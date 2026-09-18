import { z } from "zod";

export const getCollectionsSchema = z.object({
	householdId: z.string().uuid(),
});

export const createCollectionSchema = z.object({
	householdId: z.string().uuid(),
	name: z.string().trim().min(1).max(50),
});

export const updateCollectionSchema = z.object({
	householdId: z.string().uuid(),
	collectionId: z.string().uuid(),
	name: z.string().trim().min(1).max(50),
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
