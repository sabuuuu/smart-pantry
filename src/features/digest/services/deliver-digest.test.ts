import { describe, expect, it } from "vitest";
import type { Ctx } from "~/features/household/types";
import type { MorningDigest } from "../types";
import { type DeliveryDeps, deliverHouseholdDigest } from "./deliver-digest";

const ctx: Ctx = { userId: "u-1", householdId: "h-1", role: "owner" };

function digestIn(locale: "en" | "fr"): MorningDigest {
	return {
		householdId: "h-1",
		householdName: "Home",
		date: "2026-10-03",
		locale,
		headline: `headline-${locale}`,
		summary: "",
		readyRecipes: [],
		almostRecipes: [],
		expiringItems: [],
		counts: {
			readyRecipesCount: 1,
			almostRecipesCount: 0,
			expiredItemsCount: 0,
			expiringSoonCount: 0,
		},
		text: `text-${locale}`,
		markdown: "",
		html: "",
	};
}

function fakeDeps(overrides: Partial<DeliveryDeps> = {}) {
	const log = {
		generated: [] as string[],
		sent: [] as Array<[string, string]>,
		recorded: [] as string[],
	};
	const deps: DeliveryDeps = {
		generate: async (_ctx, options) => {
			const locale = options?.locale ?? "en";
			log.generated.push(locale);
			return digestIn(locale);
		},
		findLinkedMembers: async () => [
			{ userId: "a", chatId: "1", locale: "en" },
			{ userId: "b", chatId: "2", locale: "fr" },
			{ userId: "c", chatId: "3", locale: "fr" },
		],
		send: async (chatId, text) => {
			log.sent.push([chatId, text]);
		},
		recordSent: async (_ctx, date) => {
			log.recorded.push(date);
		},
		...overrides,
	};
	return { deps, log };
}

describe("deliverHouseholdDigest", () => {
	it("sends each member the digest in their own language, generated once per language", async () => {
		const { deps, log } = fakeDeps();
		const result = await deliverHouseholdDigest(ctx, "2026-10-03", deps);

		expect(log.sent).toEqual([
			["1", "text-en"],
			["2", "text-fr"],
			["3", "text-fr"],
		]);
		expect(log.generated).toEqual(["en", "fr"]);
		expect(log.recorded).toEqual(["2026-10-03"]);
		expect(result).toMatchObject({ status: "success", sentCount: 3 });
	});

	it("records nothing when no one received it, so the next run retries", async () => {
		const { deps, log } = fakeDeps({
			send: async () => {
				throw new Error("Forbidden: bot was blocked by the user");
			},
		});
		const result = await deliverHouseholdDigest(ctx, "2026-10-03", deps);

		expect(log.recorded).toEqual([]);
		expect(result.status).toBe("error");
		expect(result.error).toContain("bot was blocked");
	});

	it("records the day once anyone received it, and reports who did not", async () => {
		const { deps, log } = fakeDeps({
			send: async (chatId) => {
				if (chatId === "2") throw new Error("chat not found");
			},
		});
		const result = await deliverHouseholdDigest(ctx, "2026-10-03", deps);

		expect(log.recorded).toEqual(["2026-10-03"]);
		expect(result).toMatchObject({ status: "success", sentCount: 2 });
		expect(result.error).toBe("b: chat not found");
	});

	it("skips, without recording, a household where no one linked Telegram", async () => {
		const { deps, log } = fakeDeps({ findLinkedMembers: async () => [] });
		const result = await deliverHouseholdDigest(ctx, "2026-10-03", deps);

		expect(result.status).toBe("skipped");
		expect(log.generated).toEqual([]);
		expect(log.recorded).toEqual([]);
	});
});
