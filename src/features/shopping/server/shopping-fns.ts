import { createServerFn } from "@tanstack/react-start";
import { requireHousehold } from "~/features/household/server";
import { appErrorMiddleware } from "~/shared/lib/app-error-middleware";
import {
	addCustomShoppingItemSchema,
	addMissingForRecipesSchema,
	addMissingToShoppingSchema,
	clearCheckedShoppingItemsSchema,
	listShoppingItemsSchema,
	toggleShoppingItemSchema,
} from "../schema";
import {
	addCustomItem,
	addMissingForRecipes,
	addMissingToShopping,
	clearChecked,
	getShoppingItems,
	toggleShoppingItem,
} from "../services/shopping-service";
import type { ShoppingItemWithProduct } from "../types";

export const getShoppingItemsFn = createServerFn({ method: "GET" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => listShoppingItemsSchema.parse(data))
	.handler(async ({ data }): Promise<ShoppingItemWithProduct[]> => {
		const ctx = await requireHousehold(data.householdId);
		return getShoppingItems(ctx);
	});

export const addMissingToShoppingFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => addMissingToShoppingSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		return addMissingToShopping(ctx, data.recipeId);
	});

export const addMissingForRecipesFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => addMissingForRecipesSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		return addMissingForRecipes(ctx, data.recipeIds);
	});

export const addCustomShoppingItemFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => addCustomShoppingItemSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		return addCustomItem(ctx, data);
	});

export const toggleShoppingItemFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => toggleShoppingItemSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		return toggleShoppingItem(ctx, data.itemId, data.isChecked);
	});

export const clearCheckedShoppingItemsFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => clearCheckedShoppingItemsSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		return clearChecked(ctx);
	});
