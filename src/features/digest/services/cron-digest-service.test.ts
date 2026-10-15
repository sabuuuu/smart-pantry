import { describe, expect, it } from "vitest";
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

	const auth = { cronSecret: "secret-xyz", authHeader: "Bearer secret-xyz" };
	const asMember = async (userId: string, householdId: string) => ({
		userId,
		householdId,
		role: "owner" as const,
	});
	const parisAtEight = {
		digestEnabled: true,
		digestTime: "08:00",
		timezone: "Europe/Paris",
		lastDigestSentOn: null,
	};

	it("sends at the household's time and records its local date", async () => {
		const recorded: Array<[string, string]> = [];
		const actedAs: string[] = [];

		const result = await processScheduledDigests({
			...auth,
			// 06:30 UTC is 08:30 in Paris (CEST).
			now: new Date("2026-10-03T06:30:00Z"),
			householdFinder: async () => [
				{ id: "h-1", name: "Smith House", memberId: "user-1" },
			],
			membershipChecker: async (userId, householdId) => {
				actedAs.push(userId);
				return asMember(userId, householdId);
			},
			preferencesFinder: async () => parisAtEight,
			findLinkedMembers: async () => [
				{ userId: "user-1", chatId: "42", locale: "en" },
			],
			generate: async () => sampleDigest,
			send: async () => {},
			recordSent: async (ctx, date) => {
				recorded.push([ctx.householdId, date]);
			},
		});

		expect(actedAs).toEqual(["user-1"]);
		expect(recorded).toEqual([["h-1", "2026-10-03"]]);
		expect(result.ok).toBe(true);
		if (result.ok) {
			expect(result.successful).toBe(1);
			expect(result.households[0]?.sentCount).toBe(1);
			expect(result.households[0]?.readyCount).toBe(3);
			expect(result.households[0]?.expiringCount).toBe(2);
		}
	});

	it("skips disabled and not-yet-due households without generating", async () => {
		const generated: string[] = [];

		const result = await processScheduledDigests({
			...auth,
			now: new Date("2026-10-03T05:00:00Z"), // 07:00 in Paris
			householdFinder: async () => [
				{ id: "h-off", name: "Off", memberId: "u-1" },
				{ id: "h-early", name: "Early", memberId: "u-2" },
				{ id: "h-sent", name: "Sent", memberId: "u-3" },
			],
			membershipChecker: asMember,
			preferencesFinder: async (ctx) => {
				if (ctx.householdId === "h-off") {
					return { ...parisAtEight, digestTime: "06:00", digestEnabled: false };
				}
				if (ctx.householdId === "h-sent") {
					return {
						...parisAtEight,
						digestTime: "06:00",
						lastDigestSentOn: "2026-10-03",
					};
				}
				return parisAtEight;
			},
			generate: async (ctx) => {
				generated.push(ctx.householdId);
				return sampleDigest;
			},
		});

		expect(generated).toEqual([]);
		expect(result.ok).toBe(true);
		if (result.ok) {
			expect(result.households.map((h) => h.headline)).toEqual([
				"Digest disabled",
				"Not due",
				"Not due",
			]);
		}
	});

	it("handles individual household failures without aborting the batch", async () => {
		const result = await processScheduledDigests({
			...auth,
			now: new Date("2026-10-03T12:00:00Z"),
			householdFinder: async () => [
				{ id: "h-1", name: "Failing House", memberId: "user-gone" },
				{ id: "h-2", name: "Working House", memberId: "user-2" },
			],
			membershipChecker: async (userId, householdId) => {
				if (userId === "user-gone") throw new Error("User not found");
				return asMember(userId, householdId);
			},
			preferencesFinder: async () => parisAtEight,
			findLinkedMembers: async () => [
				{ userId: "user-2", chatId: "7", locale: "fr" },
			],
			generate: async () => sampleDigest,
			send: async () => {},
			recordSent: async () => {},
		});

		expect(result.ok).toBe(true);
		if (result.ok) {
			expect(result.households[0]?.status).toBe("error");
			expect(result.households[0]?.error).toBe("User not found");
			expect(result.households[1]?.status).toBe("success");
		}
	});

	it("records an error, and sends nothing, when preferences cannot be read", async () => {
		const sent: string[] = [];

		const result = await processScheduledDigests({
			...auth,
			now: new Date("2026-10-03T12:00:00Z"),
			householdFinder: async () => [
				{ id: "h-1", name: "Opted-out House", memberId: "user-1" },
			],
			membershipChecker: asMember,
			preferencesFinder: async () => {
				throw new Error("connection reset");
			},
			findLinkedMembers: async () => [
				{ userId: "user-1", chatId: "42", locale: "en" },
			],
			generate: async () => sampleDigest,
			send: async (chatId) => {
				sent.push(chatId);
			},
		});

		expect(sent).toEqual([]);
		expect(result.ok).toBe(true);
		if (result.ok) {
			expect(result.households[0]?.status).toBe("error");
			expect(result.households[0]?.error).toBe("connection reset");
		}
	});
});
