import { z } from "zod";

export const listPantrySchema = z.object({
	householdId: z.string().uuid(),
	collectionId: z.string().uuid().optional(),
});

export const getExpiringPantrySchema = z.object({
	householdId: z.string().uuid(),
	maxDays: z.number().int().min(0).max(60).optional().default(7),
});

export const setPantryItemStatusSchema = z.object({
	householdId: z.string().uuid(),
	itemId: z.string().uuid(),
	status: z.enum(["in_stock", "low", "out"]),
});

export const openPantryItemSchema = z.object({
	householdId: z.string().uuid(),
	itemId: z.string().uuid(),
	openedAt: z
		.string()
		.regex(/^\d{4}-\d{2}-\d{2}$/)
		.optional(),
});

export const closePantryItemSchema = z.object({
	householdId: z.string().uuid(),
	itemId: z.string().uuid(),
});

export const addPantryItemSchema = z.object({
	householdId: z.string().uuid(),
	productId: z.string().uuid(),
	location: z.enum(["pantry", "fridge", "freezer", "counter"]).optional(),
	status: z.enum(["in_stock", "low", "out"]).optional().default("in_stock"),
	quantity: z.string().optional().nullable(),
	unit: z.string().optional().nullable(),
	expiresAt: z
		.string()
		.regex(/^\d{4}-\d{2}-\d{2}$/)
		.optional()
		.nullable(),
	barcode: z.string().max(64).optional().nullable(),
	note: z.string().max(250).optional().nullable(),
});

export const removePantryItemSchema = z.object({
	householdId: z.string().uuid(),
	itemId: z.string().uuid(),
});

export const updatePantryItemQuantitySchema = z.object({
	householdId: z.string().uuid(),
	itemId: z.string().uuid(),
	quantity: z
		.string()
		.trim()
		.regex(/^\d+(?:[.,]\d{1,2})?$/)
		.nullable(),
	unit: z.string().trim().max(20).nullable(),
});

export const updatePantryItemDetailsSchema = z.object({
	householdId: z.string().uuid(),
	itemId: z.string().uuid(),
	location: z.enum(["pantry", "fridge", "freezer", "counter"]),
	expiresAt: z
		.string()
		.regex(/^\d{4}-\d{2}-\d{2}$/)
		.nullable(),
	quantity: z
		.string()
		.trim()
		.regex(/^\d+(?:[.,]\d{1,2})?$/)
		.nullable(),
	unit: z.string().trim().max(20).nullable(),
});

export const cookedItemChangeSchema = z.object({
	itemId: z.string().uuid(),
	status: z.enum(["in_stock", "low", "out"]),
	quantity: z
		.string()
		.trim()
		.regex(/^\d+(?:[.,]\d{1,2})?$/)
		.nullable()
		.optional(),
	unit: z.string().trim().max(20).nullable().optional(),
});

export const applyCookedChangesSchema = z.object({
	householdId: z.string().uuid(),
	changes: z.array(cookedItemChangeSchema).min(1).max(50),
});

export const markPantryItemWastedSchema = z.object({
	householdId: z.string().uuid(),
	itemId: z.string().uuid(),
});

export const undoPantryItemWastedSchema = z.object({
	householdId: z.string().uuid(),
	itemId: z.string().uuid(),
	previousStatus: z.enum(["in_stock", "low", "out"]),
	eventId: z.string().uuid().nullable(),
});

export const getWasteStatsSchema = z.object({
	householdId: z.string().uuid(),
	days: z.union([z.literal(7), z.literal(30), z.literal(90)]).default(30),
});

export const searchInShopSchema = z.object({
	householdId: z.string().uuid(),
	query: z.string().trim().max(100).default(""),
	kind: z
		.enum(["food", "drink", "cleaning", "hygiene", "household", "pet", "other"])
		.optional(),
	limit: z.number().int().min(1).max(50).optional().default(30),
});

export type ListPantryInput = z.infer<typeof listPantrySchema>;
export type GetExpiringPantryInput = z.infer<typeof getExpiringPantrySchema>;
export type SetPantryItemStatusInput = z.infer<
	typeof setPantryItemStatusSchema
>;
export type OpenPantryItemInput = z.infer<typeof openPantryItemSchema>;
export type ClosePantryItemInput = z.infer<typeof closePantryItemSchema>;
export type AddPantryItemInput = z.input<typeof addPantryItemSchema>;
export type AddPantryItemOutput = z.infer<typeof addPantryItemSchema>;
export type RemovePantryItemInput = z.infer<typeof removePantryItemSchema>;
export type UpdatePantryItemQuantityInput = z.infer<
	typeof updatePantryItemQuantitySchema
>;
export type UpdatePantryItemDetailsInput = z.infer<
	typeof updatePantryItemDetailsSchema
>;
export type CookedItemChange = z.infer<typeof cookedItemChangeSchema>;
export type ApplyCookedChangesInput = z.infer<typeof applyCookedChangesSchema>;
export type MarkPantryItemWastedInput = z.infer<
	typeof markPantryItemWastedSchema
>;
export type UndoPantryItemWastedInput = z.infer<
	typeof undoPantryItemWastedSchema
>;
export type GetWasteStatsInput = z.infer<typeof getWasteStatsSchema>;
export type SearchInShopInput = z.input<typeof searchInShopSchema>;
export type SearchInShopOutput = z.infer<typeof searchInShopSchema>;
