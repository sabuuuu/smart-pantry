import { z } from "zod";

export const createRecipeSchema = z.object({
	householdId: z.string().uuid(),
	title: z.string().trim().min(1, "Title is required").max(120),
	prepMinutes: z.coerce.number().int().min(1).max(1440).optional().nullable(),
	servings: z.coerce.number().int().min(1).max(100).optional().nullable(),
	sourceUrl: z.string().trim().url().optional().nullable().or(z.literal("")),
	instructions: z.string().trim().max(5000).optional().nullable(),
	ingredientsText: z
		.string()
		.trim()
		.min(1, "At least one ingredient is required"),
});

export const listRecipesSchema = z.object({
	householdId: z.string().uuid(),
});

export const toggleFavouriteRecipeSchema = z.object({
	householdId: z.string().uuid(),
	recipeId: z.string().uuid(),
	isFavourite: z.boolean(),
});

export const deleteRecipeSchema = z.object({
	householdId: z.string().uuid(),
	recipeId: z.string().uuid(),
});

export const mapIngredientSchema = z.object({
	householdId: z.string().uuid(),
	recipeId: z.string().uuid(),
	ingredientId: z.string().uuid(),
	productId: z.string().uuid(),
	alias: z.string().trim().max(100).optional(),
});

export const unmapIngredientSchema = z.object({
	householdId: z.string().uuid(),
	recipeId: z.string().uuid(),
	ingredientId: z.string().uuid(),
});

export const suggestCandidatesSchema = z.object({
	householdId: z.string().uuid(),
	rawText: z.string().trim().min(1),
	limit: z.coerce.number().int().min(1).max(20).optional().default(6),
});

export const getHouseholdReadinessSchema = z.object({
	householdId: z.string().uuid(),
	maxMinutes: z.coerce.number().int().min(1).max(1440).optional(),
});

export const getMissingForRecipeSchema = z.object({
	householdId: z.string().uuid(),
	recipeId: z.string().uuid(),
});

export type CreateRecipeInput = z.infer<typeof createRecipeSchema>;
export type ListRecipesInput = z.infer<typeof listRecipesSchema>;
export type ToggleFavouriteRecipeInput = z.infer<
	typeof toggleFavouriteRecipeSchema
>;
export type DeleteRecipeInput = z.infer<typeof deleteRecipeSchema>;
export type MapIngredientInput = z.infer<typeof mapIngredientSchema>;
export type UnmapIngredientInput = z.infer<typeof unmapIngredientSchema>;
export type SuggestCandidatesInput = z.infer<typeof suggestCandidatesSchema>;
export type GetHouseholdReadinessInput = z.infer<
	typeof getHouseholdReadinessSchema
>;
export type GetMissingForRecipeInput = z.infer<
	typeof getMissingForRecipeSchema
>;
