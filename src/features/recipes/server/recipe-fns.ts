import { createServerFn } from "@tanstack/react-start";
import { requireHousehold } from "~/features/household/server";
import { appErrorMiddleware } from "~/shared/lib/app-error-middleware";
import {
	createRecipeSchema,
	deleteRecipeSchema,
	getHouseholdReadinessSchema,
	getMissingForRecipeSchema,
	listRecipesSchema,
	mapIngredientSchema,
	suggestCandidatesSchema,
	toggleFavouriteRecipeSchema,
	unmapIngredientSchema,
	updateRecipeSchema,
} from "../schema";
import {
	getHouseholdReadiness,
	getMissingForRecipe,
} from "../services/readiness-service";
import {
	createRecipe,
	getIngredientCandidates,
	getRecipe,
	listRecipes,
	mapIngredient,
	removeRecipe,
	toggleFavourite,
	unmapIngredient,
	updateRecipe,
} from "../services/recipe-service";
import type { RecipeWithIngredients } from "../types";

function serializeRecipe(r: RecipeWithIngredients) {
	return {
		...r,
		createdAt:
			r.createdAt instanceof Date
				? r.createdAt.toISOString()
				: new Date(r.createdAt).toISOString(),
		updatedAt:
			r.updatedAt instanceof Date
				? r.updatedAt.toISOString()
				: new Date(r.updatedAt).toISOString(),
	};
}

export const getRecipesFn = createServerFn({ method: "GET" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => listRecipesSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		const recipes = await listRecipes(ctx);
		return recipes.map(serializeRecipe);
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
		return serializeRecipe(recipe);
	});

export const createRecipeFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => createRecipeSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		const created = await createRecipe(ctx, data);
		return serializeRecipe(created);
	});

export const updateRecipeFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => updateRecipeSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		const updated = await updateRecipe(ctx, data);
		return serializeRecipe(updated);
	});

export const toggleFavouriteRecipeFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => toggleFavouriteRecipeSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		const updated = await toggleFavourite(ctx, data.recipeId, data.isFavourite);
		return {
			...updated,
			createdAt:
				updated.createdAt instanceof Date
					? updated.createdAt.toISOString()
					: new Date(updated.createdAt).toISOString(),
			updatedAt:
				updated.updatedAt instanceof Date
					? updated.updatedAt.toISOString()
					: new Date(updated.updatedAt).toISOString(),
		};
	});

export const deleteRecipeFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => deleteRecipeSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		return removeRecipe(ctx, data.recipeId);
	});

export const mapIngredientFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => mapIngredientSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		return mapIngredient(ctx, data);
	});

export const unmapIngredientFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => unmapIngredientSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		return unmapIngredient(ctx, data);
	});

export const suggestCandidatesFn = createServerFn({ method: "GET" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => suggestCandidatesSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		return getIngredientCandidates(ctx, data.rawText, data.limit);
	});

export const getHouseholdReadinessFn = createServerFn({ method: "GET" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => getHouseholdReadinessSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		return getHouseholdReadiness(ctx, { maxMinutes: data.maxMinutes });
	});

export const getMissingForRecipeFn = createServerFn({ method: "GET" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => getMissingForRecipeSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		return getMissingForRecipe(ctx, data.recipeId);
	});
