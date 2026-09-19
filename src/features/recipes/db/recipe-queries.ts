import { and, desc, eq } from "drizzle-orm";
import { type Executor, getDb } from "~/db/client";
import {
	type Recipe,
	type RecipeIngredient,
	recipeIngredients,
	recipes,
} from "~/db/schema/recipes";
import type { Ctx } from "~/features/household";

export type RecipeWithIngredientsRow = {
	recipe: Recipe;
	ingredients: RecipeIngredient[];
};

export async function findRecipesByHousehold(
	ctx: Ctx,
	executor?: Executor,
): Promise<RecipeWithIngredientsRow[]> {
	const db = executor ?? getDb();

	const recipeList = await db
		.select()
		.from(recipes)
		.where(eq(recipes.householdId, ctx.householdId))
		.orderBy(desc(recipes.isFavourite), desc(recipes.createdAt));

	if (recipeList.length === 0) return [];

	const recipeIds = recipeList.map((r) => r.id);
	const allIngredients = await db
		.select()
		.from(recipeIngredients)
		.orderBy(recipeIngredients.position);

	// Group ingredients by recipeId
	const ingredientsByRecipe = new Map<string, RecipeIngredient[]>();
	for (const ing of allIngredients) {
		if (!recipeIds.includes(ing.recipeId)) continue;
		const list = ingredientsByRecipe.get(ing.recipeId) ?? [];
		list.push(ing);
		ingredientsByRecipe.set(ing.recipeId, list);
	}

	return recipeList.map((r) => ({
		recipe: r,
		ingredients: ingredientsByRecipe.get(r.id) ?? [],
	}));
}

export async function findRecipeById(
	ctx: Ctx,
	recipeId: string,
	executor?: Executor,
): Promise<RecipeWithIngredientsRow | null> {
	const db = executor ?? getDb();

	const [recipe] = await db
		.select()
		.from(recipes)
		.where(
			and(eq(recipes.id, recipeId), eq(recipes.householdId, ctx.householdId)),
		)
		.limit(1);

	if (!recipe) return null;

	const ingredients = await db
		.select()
		.from(recipeIngredients)
		.where(eq(recipeIngredients.recipeId, recipe.id))
		.orderBy(recipeIngredients.position);

	return { recipe, ingredients };
}

export type NewRecipeData = {
	title: string;
	prepMinutes?: number | null;
	servings?: number | null;
	sourceUrl?: string | null;
	instructions?: string | null;
	rawText?: string | null;
};

export async function insertRecipeWithIngredients(
	ctx: Ctx,
	data: NewRecipeData,
	ingredientLines: string[],
): Promise<RecipeWithIngredientsRow> {
	const db = getDb();

	return db.transaction(async (tx) => {
		const [recipe] = await tx
			.insert(recipes)
			.values({
				householdId: ctx.householdId,
				title: data.title,
				prepMinutes: data.prepMinutes ?? null,
				servings: data.servings ?? null,
				sourceUrl: data.sourceUrl || null,
				instructions: data.instructions || null,
				rawText: data.rawText || null,
				createdBy: ctx.userId,
			})
			.returning();

		if (!recipe) {
			throw new Error("Failed to insert recipe");
		}

		let ingredients: RecipeIngredient[] = [];
		if (ingredientLines.length > 0) {
			ingredients = await tx
				.insert(recipeIngredients)
				.values(
					ingredientLines.map((line, idx) => ({
						recipeId: recipe.id,
						rawText: line,
						position: idx,
						productId: null,
					})),
				)
				.returning();
		}

		return { recipe, ingredients };
	});
}

export async function updateRecipeFavourite(
	ctx: Ctx,
	recipeId: string,
	isFavourite: boolean,
	executor?: Executor,
): Promise<Recipe | null> {
	const db = executor ?? getDb();

	const [updated] = await db
		.update(recipes)
		.set({ isFavourite, updatedAt: new Date() })
		.where(
			and(eq(recipes.id, recipeId), eq(recipes.householdId, ctx.householdId)),
		)
		.returning();

	return updated ?? null;
}

export async function deleteRecipeById(
	ctx: Ctx,
	recipeId: string,
	executor?: Executor,
): Promise<boolean> {
	const db = executor ?? getDb();

	const result = await db
		.delete(recipes)
		.where(
			and(eq(recipes.id, recipeId), eq(recipes.householdId, ctx.householdId)),
		)
		.returning({ id: recipes.id });

	return result.length > 0;
}
