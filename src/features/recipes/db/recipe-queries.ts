import { and, desc, eq, inArray } from "drizzle-orm";
import { type Executor, getDb } from "~/db/client";
import { products } from "~/db/schema/products";
import {
	type Recipe,
	type RecipeIngredient,
	recipeIngredients,
	recipes,
} from "~/db/schema/recipes";
import type { Ctx } from "~/features/household";

export type RecipeIngredientDetail = RecipeIngredient & {
	productName?: string | null;
	productBrand?: string | null;
	productKind?: string | null;
};

export type RecipeWithIngredientsRow = {
	recipe: Recipe;
	ingredients: RecipeIngredientDetail[];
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
	// Scoped in SQL, not in JS: without the `where` this pulled every household's
	// ingredient rows across the wire and filtered them here.
	const allIngredientsRows = await db
		.select({
			ingredient: recipeIngredients,
			product: {
				name: products.name,
				brand: products.brand,
				kind: products.kind,
			},
		})
		.from(recipeIngredients)
		.leftJoin(products, eq(recipeIngredients.productId, products.id))
		.where(inArray(recipeIngredients.recipeId, recipeIds))
		.orderBy(recipeIngredients.position);

	// Group ingredients by recipeId
	const ingredientsByRecipe = new Map<string, RecipeIngredientDetail[]>();
	for (const row of allIngredientsRows) {
		const list = ingredientsByRecipe.get(row.ingredient.recipeId) ?? [];
		list.push({
			...row.ingredient,
			productName: row.product?.name ?? null,
			productBrand: row.product?.brand ?? null,
			productKind: row.product?.kind ?? null,
		});
		ingredientsByRecipe.set(row.ingredient.recipeId, list);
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

	const rows = await db
		.select({
			ingredient: recipeIngredients,
			product: {
				name: products.name,
				brand: products.brand,
				kind: products.kind,
			},
		})
		.from(recipeIngredients)
		.leftJoin(products, eq(recipeIngredients.productId, products.id))
		.where(eq(recipeIngredients.recipeId, recipe.id))
		.orderBy(recipeIngredients.position);

	const ingredients: RecipeIngredientDetail[] = rows.map((r) => ({
		...r.ingredient,
		productName: r.product?.name ?? null,
		productBrand: r.product?.brand ?? null,
		productKind: r.product?.kind ?? null,
	}));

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

export type NewIngredientRow = {
	rawText: string;
	quantity: string | null;
	unit: string | null;
	optional: boolean;
};

export async function insertRecipeWithIngredients(
	ctx: Ctx,
	data: NewRecipeData,
	ingredientRows: NewIngredientRow[],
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

		let ingredients: RecipeIngredientDetail[] = [];
		if (ingredientRows.length > 0) {
			const inserted = await tx
				.insert(recipeIngredients)
				.values(
					ingredientRows.map((row, idx) => ({
						recipeId: recipe.id,
						rawText: row.rawText,
						quantity: row.quantity,
						unit: row.unit,
						optional: row.optional,
						position: idx,
						productId: null,
					})),
				)
				.returning();

			ingredients = inserted.map((ing) => ({
				...ing,
				productName: null,
				productBrand: null,
				productKind: null,
			}));
		}

		return { recipe, ingredients };
	});
}

export async function updateRecipeIngredientProduct(
	ctx: Ctx,
	ingredientId: string,
	productId: string | null,
	executor?: Executor,
): Promise<RecipeIngredientDetail | null> {
	const db = executor ?? getDb();

	// Tenancy guard: verify the ingredient's recipe belongs to this household
	const [existing] = await db
		.select({ id: recipeIngredients.id })
		.from(recipeIngredients)
		.innerJoin(recipes, eq(recipeIngredients.recipeId, recipes.id))
		.where(
			and(
				eq(recipeIngredients.id, ingredientId),
				eq(recipes.householdId, ctx.householdId),
			),
		)
		.limit(1);

	if (!existing) return null;

	const [updated] = await db
		.update(recipeIngredients)
		.set({ productId })
		.where(eq(recipeIngredients.id, ingredientId))
		.returning();

	if (!updated) return null;

	let productInfo = null;
	if (productId) {
		const [p] = await db
			.select({
				name: products.name,
				brand: products.brand,
				kind: products.kind,
			})
			.from(products)
			.where(eq(products.id, productId))
			.limit(1);
		productInfo = p;
	}

	return {
		...updated,
		productName: productInfo?.name ?? null,
		productBrand: productInfo?.brand ?? null,
		productKind: productInfo?.kind ?? null,
	};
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
