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

export type CreateRecipeInput = z.infer<typeof createRecipeSchema>;
export type ListRecipesInput = z.infer<typeof listRecipesSchema>;
export type ToggleFavouriteRecipeInput = z.infer<
	typeof toggleFavouriteRecipeSchema
>;
export type DeleteRecipeInput = z.infer<typeof deleteRecipeSchema>;
