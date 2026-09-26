import { z } from "zod";

export const searchProductsSchema = z.object({
	householdId: z.string().uuid(),
	query: z.string().trim().min(1).max(100),
	kind: z
		.enum(["food", "drink", "cleaning", "hygiene", "household", "pet", "other"])
		.optional(),
	limit: z.number().int().min(1).max(50).optional().default(20),
});

export const listStaplesOrRecentSchema = z.object({
	householdId: z.string().uuid(),
	kind: z
		.enum(["food", "drink", "cleaning", "hygiene", "household", "pet", "other"])
		.optional(),
	limit: z.number().int().min(1).max(50).optional().default(20),
});

export const createCustomProductSchema = z.object({
	householdId: z.string().uuid(),
	name: z.string().trim().min(1).max(100),
	brand: z.string().trim().max(100).optional().nullable(),
	kind: z
		.enum(["food", "drink", "cleaning", "hygiene", "household", "pet", "other"])
		.optional()
		.default("food"),
	category: z.string().trim().max(50).optional().nullable(),
	defaultLocation: z
		.enum(["pantry", "fridge", "freezer", "counter"])
		.optional()
		.default("pantry"),
	defaultUnit: z.string().trim().max(20).optional().nullable(),
	isStaple: z.boolean().optional().default(false),
	shelfLifePantry: z.number().int().positive().optional().nullable(),
	shelfLifeFridge: z.number().int().positive().optional().nullable(),
	shelfLifeFreezer: z.number().int().positive().optional().nullable(),
	shelfLifeOpened: z.number().int().positive().optional().nullable(),
});

export const lookupBarcodeSchema = z.object({
	householdId: z.string().uuid(),
	barcode: z.string().trim().min(3).max(64),
});

export const addFromBarcodeSchema = z.object({
	householdId: z.string().uuid(),
	barcode: z.string().trim().min(3).max(64),
	name: z.string().trim().min(1).max(100),
	brand: z.string().trim().max(100).optional().nullable(),
	kind: z
		.enum(["food", "drink", "cleaning", "hygiene", "household", "pet", "other"])
		.optional()
		.default("food"),
	category: z.string().trim().max(100).optional().nullable(),
	defaultLocation: z
		.enum(["pantry", "fridge", "freezer", "counter"])
		.optional()
		.default("pantry"),
	imageUrl: z.string().url().optional().nullable(),
});

export type SearchProductsInput = z.infer<typeof searchProductsSchema>;
export type ListStaplesOrRecentInput = z.infer<
	typeof listStaplesOrRecentSchema
>;
export type CreateCustomProductInput = z.input<
	typeof createCustomProductSchema
>;
export type CreateCustomProductOutput = z.infer<
	typeof createCustomProductSchema
>;
export type LookupBarcodeInput = z.infer<typeof lookupBarcodeSchema>;
export type AddFromBarcodeInput = z.input<typeof addFromBarcodeSchema>;
export type AddFromBarcodeOutput = z.infer<typeof addFromBarcodeSchema>;
