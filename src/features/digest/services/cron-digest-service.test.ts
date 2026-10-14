import { describe, expect, it } from "vitest";
import type { Ctx } from "~/features/household/types";
import type { MorningDigest } from "../types";
import {
	processScheduledDigests,
	validateCronSecret,
} from "./cron-digest-service";

const sampleDigest: MorningDigest = {
	householdId: "h-1",
	householdName: "The Smiths",
	date: "2026-10-03",
	locale: "en",
	headline: "3 recipes ready to cook tonight",
	summary: "Pantry is well stocked.",
	readyRecipes: [
		{
			id: "rec-1",
			title: "Tomato Pasta",
			prepMinutes: 10,
			isFavourite: true,
			verdict: "ready",
			missingCount: 0,
			missingIngredients: [],
		},
	],
	almostRecipes: [],
	expiringItems: [
		{
			id: "item-1",
			productId: "prod-1",
			name: "Milk",
			expiresAt: "2026-10-04",
			daysUntilExpiry: 1,
			category: "urgent",
		},
	],
	counts: {
		readyRecipesCount: 3,
		almostRecipesCount: 1,
		expiringSoonCount: 2,
		expiredItemsCount: 0,
	},
	text: "...",
	markdown: "...",
	html: "<p>...</p>",
};

describe("validateCronSecret", () => {
	it("accepts valid Bearer token", () => {
		expect(
			validateCronSecret("Bearer test-secret-123", "test-secret-123"),
		).toBe(true);
	});

	it("rejects mismatched token", () => {
		expect(validateCronSecret("Bearer wrong-secret", "test-secret-123")).toBe(
			false,
		);
	});

	it("rejects non-Bearer scheme or missing header", () => {
		expect(validateCronSecret("Basic dXNlcjpwYXNz", "test-secret-123")).toBe(
			false,
		);
		expect(validateCronSecret(null, "test-secret-123")).toBe(false);
		expect(validateCronSecret(undefined, "test-secret-123")).toBe(false);
		expect(validateCronSecret("", "test-secret-123")).toBe(false);
	});
});

describe("processScheduledDigests", () => {
	it("returns 500 when CRON_SECRET is missing", async () => {
		const result = await processScheduledDigests({
			cronSecret: "",
			authHeader: "Bearer anything",
		});
		expect(result.ok).toBe(false);
		if (!result.ok) {
			expect(result.status).toBe(500);
			expect(result.error).toContain("CRON_SECRET");
		}
	});

	it("returns 401 when authorization header is missing or incorrect", async () => {
		const result = await processScheduledDigests({
			cronSecret: "secret-abc",
			authHeader: "Bearer invalid",
		});
		expect(result.ok).toBe(false);
		if (!result.ok) {
			expect(result.status).toBe(401);
			expect(result.error).toBe("Unauthorized");
		}
	});

	it("iterates households and generates digests for valid auth", async () => {
		const fakeHouseholds = [
			{ id: "h-1", name: "Smith House", memberId: "user-1" },
			{ id: "h-2", name: "Jones House", memberId: "user-2" },
		];

		const membershipCalls: Array<{ userId: string; householdId: string }> = [];
		const generatorCalls: Array<Ctx> = [];

		const result = await processScheduledDigests({
			cronSecret: "secret-xyz",
			authHeader: "Bearer secret-xyz",
			householdFinder: async () => fakeHouseholds,
			preferencesFinder: async () => null,
			membershipChecker: async (userId, householdId) => {
				membershipCalls.push({ userId, householdId });
				return { userId, householdId, role: "owner" };
			},
			generator: async (ctx) => {
				generatorCalls.push(ctx);
				return { ...sampleDigest, householdName: ctx.householdId };
			},
		});

		expect(result.ok).toBe(true);
		if (result.ok) {
			expect(result.status).toBe(200);
			expect(result.processed).toBe(2);
			expect(result.successful).toBe(2);
			expect(result.households).toHaveLength(2);
			expect(result.households[0]?.status).toBe("success");
			expect(result.households[0]?.readyCount).toBe(3);
			expect(result.households[0]?.expiringCount).toBe(2);
		}

		expect(membershipCalls).toHaveLength(2);
		expect(generatorCalls).toHaveLength(2);
		expect(membershipCalls[0]).toEqual({
			userId: "user-1",
			householdId: "h-1",
		});
	});

	it("handles individual household failures without aborting the batch", async () => {
		const fakeHouseholds = [
			{ id: "h-1", name: "Failing House", memberId: "user-deleted" },
			{ id: "h-2", name: "Working House", memberId: "user-2" },
		];

		const result = await processScheduledDigests({
			cronSecret: "secret-xyz",
			authHeader: "Bearer secret-xyz",
			householdFinder: async () => fakeHouseholds,
			preferencesFinder: async () => null,
			membershipChecker: async (userId, householdId) => {
				if (userId === "user-deleted") {
					throw new Error("User not found");
				}
				return { userId, householdId, role: "owner" };
			},
			generator: async () => sampleDigest,
		});

		expect(result.ok).toBe(true);
		if (result.ok) {
			expect(result.processed).toBe(2);
			expect(result.successful).toBe(1);
			expect(result.households[0]?.status).toBe("error");
			expect(result.households[0]?.error).toBe("User not found");
			expect(result.households[1]?.status).toBe("success");
		}
	});

	it("skips households with digest disabled or active quiet hours", async () => {
		const fakeHouseholds = [
			{ id: "h-disabled", name: "Disabled House", memberId: "user-1" },
			{ id: "h-quiet", name: "Quiet House", memberId: "user-2" },
			{ id: "h-active", name: "Active House", memberId: "user-3" },
		];

		const result = await processScheduledDigests({
			cronSecret: "secret-xyz",
			authHeader: "Bearer secret-xyz",
			now: new Date("2026-10-03T02:00:00Z"), // 02:00 UTC (quiet hours for 22:00-07:00)
			householdFinder: async () => fakeHouseholds,
			membershipChecker: async (userId, householdId) => ({
				userId,
				householdId,
				role: "owner",
			}),
			preferencesFinder: async (ctx) => {
				if (ctx.householdId === "h-disabled") {
					return {
						digestEnabled: false,
						quietHoursEnabled: false,
						quietHoursStart: "22:00",
						quietHoursEnd: "07:00",
					};
				}
				if (ctx.householdId === "h-quiet") {
					return {
						digestEnabled: true,
						quietHoursEnabled: true,
						quietHoursStart: "22:00",
						quietHoursEnd: "07:00",
						timezone: "UTC",
					};
				}
				return {
					digestEnabled: true,
					quietHoursEnabled: false,
					quietHoursStart: "22:00",
					quietHoursEnd: "07:00",
				};
			},
			generator: async () => sampleDigest,
		});

		expect(result.ok).toBe(true);
		if (result.ok) {
			expect(result.processed).toBe(3);
			expect(result.successful).toBe(1);
			expect(result.households[0]?.status).toBe("skipped");
			expect(result.households[0]?.headline).toContain("disabled");
			expect(result.households[1]?.status).toBe("skipped");
			expect(result.households[1]?.headline).toContain("Quiet hours");
			expect(result.households[2]?.status).toBe("success");
		}
	});

	it("records an error, and sends nothing, when preferences cannot be read", async () => {
		const generated: string[] = [];

		const result = await processScheduledDigests({
			cronSecret: "secret-xyz",
			authHeader: "Bearer secret-xyz",
			householdFinder: async () => [
				{ id: "h-1", name: "Opted-out House", memberId: "user-1" },
			],
			membershipChecker: async (userId, householdId) => ({
				userId,
				householdId,
				role: "owner",
			}),
			preferencesFinder: async () => {
				throw new Error("connection reset");
			},
			generator: async (ctx) => {
				generated.push(ctx.householdId);
				return sampleDigest;
			},
		});

		expect(generated).toEqual([]);
		expect(result.ok).toBe(true);
		if (result.ok) {
			expect(result.successful).toBe(0);
			expect(result.households[0]?.status).toBe("error");
			expect(result.households[0]?.error).toBe("connection reset");
		}
	});
});
