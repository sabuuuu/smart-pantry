import { z } from "zod";

export const collectionFilterSchema = z.object({
	kinds: z
		.array(
			z.enum([
				"food",
				"drink",
				"cleaning",
				"hygiene",
				"household",
				"pet",
				"other",
			]),
		)
		.optional(),
	locations: z
		.array(z.enum(["pantry", "fridge", "freezer", "counter"]))
		.optional(),
	statuses: z.array(z.enum(["in_stock", "low", "out"])).optional(),
	expiringWithinDays: z.number().int().min(0).max(90).optional(),
	isStaple: z.boolean().optional(),
});

export type CollectionFilter = z.infer<typeof collectionFilterSchema>;

export const getCollectionsSchema = z.object({
	householdId: z.string().uuid(),
});

export const createCollectionSchema = z.object({
	householdId: z.string().uuid(),
	name: z.string().trim().min(1).max(50),
	filter: collectionFilterSchema.nullable().optional(),
});

export const updateCollectionSchema = z.object({
	householdId: z.string().uuid(),
	collectionId: z.string().uuid(),
	name: z.string().trim().min(1).max(50),
	filter: collectionFilterSchema.nullable().optional(),
});

export const deleteCollectionSchema = z.object({
	householdId: z.string().uuid(),
	collectionId: z.string().uuid(),
});

export const assignProductToCollectionSchema = z.object({
	householdId: z.string().uuid(),
	collectionId: z.string().uuid(),
	productId: z.string().uuid(),
});

export const removeProductFromCollectionSchema = z.object({
	householdId: z.string().uuid(),
	collectionId: z.string().uuid(),
	productId: z.string().uuid(),
});

export const getProductCollectionsSchema = z.object({
	householdId: z.string().uuid(),
	productId: z.string().uuid(),
});

export const assignRecipeToCollectionSchema = z.object({
	householdId: z.string().uuid(),
	collectionId: z.string().uuid(),
	recipeId: z.string().uuid(),
});

export const removeRecipeFromCollectionSchema = z.object({
	householdId: z.string().uuid(),
	collectionId: z.string().uuid(),
	recipeId: z.string().uuid(),
});

export const getRecipeCollectionsSchema = z.object({
	householdId: z.string().uuid(),
	recipeId: z.string().uuid(),
});

export const getRecipeCollectionMapSchema = z.object({
	householdId: z.string().uuid(),
});

export type GetCollectionsInput = z.infer<typeof getCollectionsSchema>;
export type CreateCollectionInput = z.infer<typeof createCollectionSchema>;
export type UpdateCollectionInput = z.infer<typeof updateCollectionSchema>;
export type DeleteCollectionInput = z.infer<typeof deleteCollectionSchema>;
export type AssignProductToCollectionInput = z.infer<
	typeof assignProductToCollectionSchema
>;
export type RemoveProductFromCollectionInput = z.infer<
	typeof removeProductFromCollectionSchema
>;
export type GetProductCollectionsInput = z.infer<
	typeof getProductCollectionsSchema
>;
export type AssignRecipeToCollectionInput = z.infer<
	typeof assignRecipeToCollectionSchema
>;
export type RemoveRecipeFromCollectionInput = z.infer<
	typeof removeRecipeFromCollectionSchema
>;
export type GetRecipeCollectionsInput = z.infer<
	typeof getRecipeCollectionsSchema
>;
export type GetRecipeCollectionMapInput = z.infer<
	typeof getRecipeCollectionMapSchema
>;
