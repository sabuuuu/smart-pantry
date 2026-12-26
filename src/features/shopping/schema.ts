import { z } from "zod";

export const listShoppingItemsSchema = z.object({
	householdId: z.string().uuid(),
});

export const addMissingToShoppingSchema = z.object({
	householdId: z.string().uuid(),
	recipeId: z.string().uuid(),
});

export const addMissingForRecipesSchema = z.object({
	householdId: z.string().uuid(),
	recipeIds: z.array(z.string().uuid()).min(1).max(30),
});

export const addCustomShoppingItemSchema = z.object({
	householdId: z.string().uuid(),
	label: z.string().trim().min(1).max(120),
	productId: z.string().uuid().optional(),
});

export const toggleShoppingItemSchema = z.object({
	householdId: z.string().uuid(),
	itemId: z.string().uuid(),
	isChecked: z.boolean(),
});

export const clearCheckedShoppingItemsSchema = z.object({
	householdId: z.string().uuid(),
});

export type ListShoppingItemsInput = z.infer<typeof listShoppingItemsSchema>;
export type AddMissingToShoppingInput = z.infer<
	typeof addMissingToShoppingSchema
>;
export type AddMissingForRecipesInput = z.infer<
	typeof addMissingForRecipesSchema
>;
export type AddCustomShoppingItemInput = z.infer<
	typeof addCustomShoppingItemSchema
>;
export type ToggleShoppingItemInput = z.infer<typeof toggleShoppingItemSchema>;
export type ClearCheckedShoppingItemsInput = z.infer<
	typeof clearCheckedShoppingItemsSchema
>;
