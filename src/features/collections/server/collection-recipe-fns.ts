import { createServerFn } from "@tanstack/react-start";
import { requireHousehold } from "~/features/household/server";
import { appErrorMiddleware } from "~/shared/lib/app-error-middleware";
import {
	assignRecipeToCollection,
	findCollectionsForRecipe,
	findRecipeCollectionMap,
	removeRecipeFromCollection,
} from "../db/collection-recipe-queries";
import {
	assignRecipeToCollectionSchema,
	getRecipeCollectionMapSchema,
	getRecipeCollectionsSchema,
	removeRecipeFromCollectionSchema,
} from "../schema";

export const assignRecipeToCollectionFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => assignRecipeToCollectionSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		return assignRecipeToCollection(ctx, data.collectionId, data.recipeId);
	});

export const removeRecipeFromCollectionFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => removeRecipeFromCollectionSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		return removeRecipeFromCollection(ctx, data.collectionId, data.recipeId);
	});

export const getRecipeCollectionsFn = createServerFn({ method: "GET" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => getRecipeCollectionsSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		return findCollectionsForRecipe(ctx, data.recipeId);
	});

export const getRecipeCollectionMapFn = createServerFn({ method: "GET" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => getRecipeCollectionMapSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		return findRecipeCollectionMap(ctx);
	});
