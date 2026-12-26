import { and, desc, eq, ne } from "drizzle-orm";
import { type Executor, getDb } from "~/db/client";
import { products, recipes, shoppingItems } from "~/db/schema";
import type { Ctx } from "~/features/household";
import type { MissingIngredient } from "~/features/recipes";
import type { ShoppingItemWithProduct } from "../types";

export async function findShoppingItemsByHousehold(
	ctx: Ctx,
	exec: Executor = getDb(),
): Promise<ShoppingItemWithProduct[]> {
	const rows = await exec
		.select({
			id: shoppingItems.id,
			householdId: shoppingItems.householdId,
			productId: shoppingItems.productId,
			label: shoppingItems.label,
			reason: shoppingItems.reason,
			sourceRecipeId: shoppingItems.sourceRecipeId,
			sourceRecipeTitle: recipes.title,
			quantity: shoppingItems.quantity,
			unit: shoppingItems.unit,
			isChecked: shoppingItems.isChecked,
			addedBy: shoppingItems.addedBy,
			checkedBy: shoppingItems.checkedBy,
			productName: products.name,
			productBrand: products.brand,
			productCategory: products.category,
			productDefaultLocation: products.defaultLocation,
			createdAt: shoppingItems.createdAt,
			checkedAt: shoppingItems.checkedAt,
		})
		.from(shoppingItems)
		.leftJoin(products, eq(shoppingItems.productId, products.id))
		.leftJoin(recipes, eq(shoppingItems.sourceRecipeId, recipes.id))
		.where(eq(shoppingItems.householdId, ctx.householdId))
		.orderBy(shoppingItems.isChecked, desc(shoppingItems.createdAt));

	return rows;
}

export async function findShoppingItemById(
	ctx: Ctx,
	itemId: string,
	exec: Executor = getDb(),
): Promise<ShoppingItemWithProduct | null> {
	const [row] = await exec
		.select({
			id: shoppingItems.id,
			householdId: shoppingItems.householdId,
			productId: shoppingItems.productId,
			label: shoppingItems.label,
			reason: shoppingItems.reason,
			sourceRecipeId: shoppingItems.sourceRecipeId,
			sourceRecipeTitle: recipes.title,
			quantity: shoppingItems.quantity,
			unit: shoppingItems.unit,
			isChecked: shoppingItems.isChecked,
			addedBy: shoppingItems.addedBy,
			checkedBy: shoppingItems.checkedBy,
			productName: products.name,
			productBrand: products.brand,
			productCategory: products.category,
			productDefaultLocation: products.defaultLocation,
			createdAt: shoppingItems.createdAt,
			checkedAt: shoppingItems.checkedAt,
		})
		.from(shoppingItems)
		.leftJoin(products, eq(shoppingItems.productId, products.id))
		.leftJoin(recipes, eq(shoppingItems.sourceRecipeId, recipes.id))
		.where(
			and(
				eq(shoppingItems.id, itemId),
				eq(shoppingItems.householdId, ctx.householdId),
			),
		)
		.limit(1);

	return row ?? null;
}

export async function insertMissingItemsForRecipe(
	ctx: Ctx,
	recipeId: string,
	missingItems: MissingIngredient[],
	exec: Executor = getDb(),
): Promise<number> {
	if (missingItems.length === 0) return 0;

	// Query existing unchecked items for this household to avoid duplicate rows
	const existing = await exec
		.select({
			productId: shoppingItems.productId,
			label: shoppingItems.label,
		})
		.from(shoppingItems)
		.where(
			and(
				eq(shoppingItems.householdId, ctx.householdId),
				eq(shoppingItems.isChecked, false),
			),
		);

	const existingProductIds = new Set(
		existing
			.map((e) => e.productId)
			.filter((id): id is string => typeof id === "string"),
	);
	const existingLabels = new Set(
		existing
			.map((e) => e.label?.toLowerCase().trim())
			.filter((l): l is string => Boolean(l)),
	);

	const toInsert = missingItems.filter((item) => {
		if (item.productId && existingProductIds.has(item.productId)) return false;
		const label = (item.productName ?? item.rawText).toLowerCase().trim();
		if (existingLabels.has(label)) return false;
		return true;
	});

	if (toInsert.length === 0) return 0;

	await exec.insert(shoppingItems).values(
		toInsert.map((item) => ({
			householdId: ctx.householdId,
			productId: item.productId,
			label: item.productName ?? item.rawText,
			reason: "recipe" as const,
			sourceRecipeId: recipeId,
			addedBy: ctx.userId,
			isChecked: false,
		})),
	);

	return toInsert.length;
}

export async function insertCustomShoppingItem(
	ctx: Ctx,
	input: { label: string; productId?: string },
	exec: Executor = getDb(),
) {
	const [created] = await exec
		.insert(shoppingItems)
		.values({
			householdId: ctx.householdId,
			label: input.label,
			productId: input.productId ?? null,
			reason: "manual",
			addedBy: ctx.userId,
			isChecked: false,
		})
		.returning();

	return created;
}

export async function updateShoppingItemChecked(
	ctx: Ctx,
	itemId: string,
	isChecked: boolean,
	exec: Executor = getDb(),
) {
	// `ne(isChecked)` makes this a real transition, not an idempotent write:
	// a redundant toggle returns null, so the caller does not re-stock the
	// pantry or append another `bought` row to the consumption log.
	const [updated] = await exec
		.update(shoppingItems)
		.set({
			isChecked,
			checkedAt: isChecked ? new Date() : null,
			checkedBy: isChecked ? ctx.userId : null,
		})
		.where(
			and(
				eq(shoppingItems.id, itemId),
				eq(shoppingItems.householdId, ctx.householdId),
				ne(shoppingItems.isChecked, isChecked),
			),
		)
		.returning();

	if (updated) return { item: updated, changed: true as const };

	// Already in the requested state — hand it back, but tell the caller nothing
	// transitioned so it skips the pantry write and the consumption row.
	const [current] = await exec
		.select()
		.from(shoppingItems)
		.where(
			and(
				eq(shoppingItems.id, itemId),
				eq(shoppingItems.householdId, ctx.householdId),
			),
		)
		.limit(1);

	return current ? { item: current, changed: false as const } : null;
}

export async function deleteCheckedShoppingItems(
	ctx: Ctx,
	exec: Executor = getDb(),
): Promise<number> {
	const deleted = await exec
		.delete(shoppingItems)
		.where(
			and(
				eq(shoppingItems.householdId, ctx.householdId),
				eq(shoppingItems.isChecked, true),
			),
		)
		.returning({ id: shoppingItems.id });

	return deleted.length;
}
