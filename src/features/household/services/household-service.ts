import { type Executor, getDb } from "~/db/client";
import { updateDefaultHousehold } from "~/features/auth/db/profile-queries";
import { insertCollections } from "~/features/collections/db/collection-queries";
import { getCatalog, type Locale, translate } from "~/shared/i18n";
import { ConflictError } from "~/shared/lib/errors";
import { insertHousehold } from "../db/household-queries";
import {
	findHouseholdsForUser,
	insertMembership,
} from "../db/membership-queries";
import type { Ctx } from "../types";

const SEED_COLLECTION_KEYS = [
	"household.seedCooking",
	"household.seedBaking",
	"household.seedCleaning",
	"household.seedHygiene",
] as const;

/** Collection names are data the user can rename, so they seed in their locale. */
function seedCollectionNames(locale: Locale): string[] {
	const catalog = getCatalog(locale);
	return SEED_COLLECTION_KEYS.map((key) =>
		translate(catalog, key, undefined, locale),
	);
}

/**
 * Creates the household, its owner membership and its seed collections in one
 * transaction: a household with no owner is unreachable by anyone, so a partial
 * success here is worse than a failure.
 */
export async function createHousehold(
	userId: string,
	input: { name: string; locale: Locale },
	exec: Executor = getDb(),
): Promise<Ctx> {
	const existing = await findHouseholdsForUser(userId, exec);
	if (existing.some((h) => h.name.trim() === input.name.trim())) {
		throw new ConflictError(
			"error.householdNameTaken",
			`User ${userId} already has a household named "${input.name}"`,
		);
	}

	return exec.transaction(async (tx) => {
		const [household] = await insertHousehold(
			{ name: input.name.trim(), createdBy: userId },
			tx,
		);
		if (!household) throw new Error("Household insert returned no row");

		const ctx: Ctx = {
			userId,
			householdId: household.id,
			role: "owner",
		};

		await insertMembership(
			{ householdId: household.id, userId, role: "owner" },
			tx,
		);
		await insertCollections(ctx, seedCollectionNames(input.locale), tx);

		// First household becomes the default; later ones do not steal it.
		if (existing.length === 0) {
			await updateDefaultHousehold(userId, household.id, tx);
		}

		return ctx;
	});
}

export async function listHouseholds(userId: string, exec?: Executor) {
	return findHouseholdsForUser(userId, exec);
}
