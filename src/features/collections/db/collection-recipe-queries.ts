import { and, eq, isNull } from "drizzle-orm";
import { type Executor, getDb } from "~/db/client";
import { collectionRecipes, collections, recipes } from "~/db/schema";
import type { Ctx } from "~/features/household/server";

export async function assignRecipeToCollection(
	ctx: Ctx,
	collectionId: string,
	recipeId: string,
	exec: Executor = getDb(),
) {
	// Verify both collection (non-smart folder) and recipe belong to this household.
	const [coll] = await exec
		.select({ id: collections.id })
		.from(collections)
		.where(
			and(
				eq(collections.id, collectionId),
				eq(collections.householdId, ctx.householdId),
				isNull(collections.filter),
			),
		)
		.limit(1);
	if (!coll) {
		throw new Error("Folder not found in household");
	}

	const [recipe] = await exec
		.select({ id: recipes.id })
		.from(recipes)
		.where(
			and(eq(recipes.id, recipeId), eq(recipes.householdId, ctx.householdId)),
		)
		.limit(1);
	if (!recipe) {
		throw new Error("Recipe not found in household");
	}

	return exec
		.insert(collectionRecipes)
		.values({
			collectionId,
			recipeId,
			addedBy: ctx.userId ?? null,
		})
		.onConflictDoNothing()
		.returning();
}

export async function removeRecipeFromCollection(
	ctx: Ctx,
	collectionId: string,
	recipeId: string,
	exec: Executor = getDb(),
) {
	const [coll] = await exec
		.select({ id: collections.id })
		.from(collections)
		.where(
			and(
				eq(collections.id, collectionId),
				eq(collections.householdId, ctx.householdId),
			),
		)
		.limit(1);
	if (!coll) {
		throw new Error("Folder not found in household");
	}

	return exec
		.delete(collectionRecipes)
		.where(
			and(
				eq(collectionRecipes.collectionId, collectionId),
				eq(collectionRecipes.recipeId, recipeId),
			),
		)
		.returning();
}

export async function findCollectionsForRecipe(
	ctx: Ctx,
	recipeId: string,
	exec: Executor = getDb(),
) {
	return exec
		.select({
			id: collections.id,
			name: collections.name,
		})
		.from(collections)
		.innerJoin(
			collectionRecipes,
			eq(collectionRecipes.collectionId, collections.id),
		)
		.where(
			and(
				eq(collections.householdId, ctx.householdId),
				eq(collectionRecipes.recipeId, recipeId),
			),
		)
		.orderBy(collections.position);
}

/**
 * Returns every recipe's assigned folder ids for the household in a single query.
 */
export async function findRecipeCollectionMap(
	ctx: Ctx,
	exec: Executor = getDb(),
): Promise<Record<string, string[]>> {
	const rows = await exec
		.select({
			recipeId: collectionRecipes.recipeId,
			collectionId: collectionRecipes.collectionId,
		})
		.from(collectionRecipes)
		.innerJoin(collections, eq(collections.id, collectionRecipes.collectionId))
		.where(eq(collections.householdId, ctx.householdId))
		.orderBy(collections.position);

	const map: Record<string, string[]> = {};
	for (const row of rows) {
		const list = map[row.recipeId];
		if (list) {
			list.push(row.collectionId);
		} else {
			map[row.recipeId] = [row.collectionId];
		}
	}
	return map;
}
