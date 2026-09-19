import { createServerFn } from "@tanstack/react-start";
import { requireHousehold } from "~/features/household/server";
import { appErrorMiddleware } from "~/shared/lib/app-error-middleware";
import {
	createRecipeSchema,
	deleteRecipeSchema,
	listRecipesSchema,
	toggleFavouriteRecipeSchema,
} from "../schema";
import {
	createRecipe,
	getRecipe,
	listRecipes,
	removeRecipe,
	toggleFavourite,
} from "../services/recipe-service";

export const getRecipesFn = createServerFn({ method: "GET" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => listRecipesSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		const recipes = await listRecipes(ctx);
		return recipes.map((r) => ({
			...r,
			createdAt: r.createdAt.toISOString(),
			updatedAt: r.updatedAt.toISOString(),
		}));
	});

export const getRecipeFn = createServerFn({ method: "GET" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) =>
		listRecipesSchema
			.extend({ recipeId: deleteRecipeSchema.shape.recipeId })
			.parse(data),
	)
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		const recipe = await getRecipe(ctx, data.recipeId);
		return {
			...recipe,
			createdAt: recipe.createdAt.toISOString(),
			updatedAt: recipe.updatedAt.toISOString(),
		};
	});

export const createRecipeFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => createRecipeSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		const created = await createRecipe(ctx, data);
		return {
			...created,
			createdAt: created.createdAt.toISOString(),
			updatedAt: created.updatedAt.toISOString(),
		};
	});

export const toggleFavouriteRecipeFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => toggleFavouriteRecipeSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		const updated = await toggleFavourite(ctx, data.recipeId, data.isFavourite);
		return {
			...updated,
			createdAt: updated.createdAt.toISOString(),
			updatedAt: updated.updatedAt.toISOString(),
		};
	});

export const deleteRecipeFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => deleteRecipeSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		return removeRecipe(ctx, data.recipeId);
	});
