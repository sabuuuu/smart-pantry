import type { Locale } from "~/shared/i18n";
import type { GetMorningDigestInput } from "./schema";

export type DigestRecipe = {
	readonly id: string;
	readonly title: string;
	readonly prepMinutes: number | null;
	readonly isFavourite: boolean;
	readonly verdict: "ready" | "almost";
	readonly missingCount: number;
	readonly missingIngredients: string[];
};

export type DigestExpiringItem = {
	readonly id: string;
	readonly productId: string;
	readonly name: string;
	readonly expiresAt: string;
	readonly daysUntilExpiry: number;
	readonly category: "expired" | "today" | "urgent";
};

export type DigestCounts = {
	readonly readyRecipesCount: number;
	readonly almostRecipesCount: number;
	readonly expiredItemsCount: number;
	readonly expiringSoonCount: number;
};

export type MorningDigest = {
	readonly householdId: string;
	readonly householdName: string;
	readonly date: string;
	readonly locale: Locale;
	readonly headline: string;
	readonly summary: string;
	readonly readyRecipes: DigestRecipe[];
	readonly almostRecipes: DigestRecipe[];
	readonly expiringItems: DigestExpiringItem[];
	readonly counts: DigestCounts;
	readonly text: string;
	readonly markdown: string;
	readonly html: string;
};

export type { GetMorningDigestInput };
