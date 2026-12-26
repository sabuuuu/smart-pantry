import { z } from "zod";

export const createRecipeSchema = z.object({
	householdId: z.string().uuid(),
	title: z.string().trim().min(1, "Title is required").max(120),
	prepMinutes: z.coerce.number().int().min(1).max(1440).optional().nullable(),
	servings: z.coerce.number().int().min(1).max(100).optional().nullable(),
	sourceUrl: z.string().trim().url().optional().nullable().or(z.literal("")),
	instructions: z.string().trim().max(5000).optional().nullable(),
	/**
	 * Structured rows, not a blob. `recipeIngredients` already has `quantity`,
	 * `unit` and `optional` columns; the free-text path never filled them, so
	 * "200 g de farine" was stored whole and the quantity was lost. Capturing the
	 * parts at entry means the readiness engine can honour optional ingredients
	 * and the mapper gets a clean name to match on.
	 */
	ingredients: z
		.array(
			z.object({
				name: z.string().trim().min(1).max(120),
				quantity: z.string().trim().max(20).optional(),
				unit: z.string().trim().max(20).optional(),
				optional: z.boolean().optional(),
			}),
		)
		.min(1, "At least one ingredient is required")
		.max(60),
});

export const updateRecipeSchema = z.object({
	householdId: z.string().uuid(),
	recipeId: z.string().uuid(),
	title: z.string().trim().min(1, "Title is required").max(120),
	prepMinutes: z.coerce.number().int().min(1).max(1440).optional().nullable(),
	servings: z.coerce.number().int().min(1).max(100).optional().nullable(),
	sourceUrl: z.string().trim().url().optional().nullable().or(z.literal("")),
	instructions: z.string().trim().max(5000).optional().nullable(),
	ingredients: z
		.array(
			z.object({
				name: z.string().trim().min(1).max(120),
				quantity: z.string().trim().max(20).optional(),
				unit: z.string().trim().max(20).optional(),
				optional: z.boolean().optional(),
				productId: z.string().uuid().nullable().optional(),
			}),
		)
		.min(1, "At least one ingredient is required")
		.max(60),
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

export const importRecipeSchema = z.object({
	householdId: z.string().uuid(),
	url: z.string().trim().url(),
});

export const suggestPantryRecipesSchema = z.object({
	householdId: z.string().uuid(),
	maxMinutes: z.coerce.number().int().min(5).max(240).optional(),
	prioritizeExpiring: z.boolean().optional().default(true),
	locale: z.enum(["en", "fr"]).optional().default("en"),
});

export type CreateRecipeInput = z.infer<typeof createRecipeSchema>;
export type UpdateRecipeInput = z.infer<typeof updateRecipeSchema>;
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
export type ImportRecipeInput = z.infer<typeof importRecipeSchema>;
export type SuggestPantryRecipesInput = z.infer<
	typeof suggestPantryRecipesSchema
>;
