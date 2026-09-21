import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Ctx } from "~/features/household";
import * as pantryServer from "~/features/pantry/server";
import * as recipesServer from "~/features/recipes/server";
import * as queries from "../db/shopping-queries";
import {
	addMissingToShopping,
	clearChecked,
	toggleShoppingItem,
} from "./shopping-service";

vi.mock("../db/shopping-queries");
vi.mock("~/features/pantry/server");
vi.mock("~/features/recipes/server");

const mockCtx: Ctx = {
	householdId: "00000000-0000-0000-0000-000000000001",
	userId: "00000000-0000-0000-0000-000000000002",
	role: "owner",
};

describe("shopping-service", () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	describe("addMissingToShopping", () => {
		it("fetches missing ingredients and inserts them into shopping items", async () => {
			const missing = [
				{
					ingredientId: "ing-1",
					rawText: "4 eggs",
					productId: "prod-eggs",
					productName: "Eggs",
					status: "out" as const,
					verdict: "missing" as const,
					isStaple: false,
				},
			];
			vi.spyOn(recipesServer, "getMissingForRecipe").mockResolvedValue(missing);
			vi.spyOn(queries, "insertMissingItemsForRecipe").mockResolvedValue(1);

			const result = await addMissingToShopping(mockCtx, "recipe-1");
			expect(result).toEqual({ addedCount: 1 });
			expect(recipesServer.getMissingForRecipe).toHaveBeenCalledWith(
				mockCtx,
				"recipe-1",
			);
			expect(queries.insertMissingItemsForRecipe).toHaveBeenCalledWith(
				mockCtx,
				"recipe-1",
				missing,
			);
		});
	});

	describe("toggleShoppingItem", () => {
		it("updates pantry item to in_stock when checked and has productId", async () => {
			const updatedRow = {
				id: "item-1",
				householdId: mockCtx.householdId,
				productId: "prod-milk",
				label: "Milk",
				reason: "recipe" as const,
				sourceRecipeId: null,
				quantity: null,
				unit: null,
				isChecked: true,
				addedBy: mockCtx.userId,
				checkedBy: mockCtx.userId,
				checkedAt: new Date(),
				createdAt: new Date(),
			};
			vi.spyOn(queries, "updateShoppingItemChecked").mockResolvedValue({
				item: updatedRow,
				changed: true,
			});
			vi.spyOn(pantryServer, "upsertPantryItem").mockResolvedValue({} as never);
			// Milk already lives in the fridge — checking it off must flip that row,
			// not create a second one at a hardcoded "pantry" location.
			vi.spyOn(pantryServer, "findTargetLocationForProduct").mockResolvedValue(
				"fridge",
			);

			const res = await toggleShoppingItem(mockCtx, "item-1", true);
			expect(res).toEqual(updatedRow);
			expect(pantryServer.findTargetLocationForProduct).toHaveBeenCalledWith(
				mockCtx,
				"prod-milk",
			);
			expect(pantryServer.upsertPantryItem).toHaveBeenCalledWith(mockCtx, {
				productId: "prod-milk",
				location: "fridge",
				status: "in_stock",
			});
		});

		it("does not update pantry if item is unchecked", async () => {
			const updatedRow = {
				id: "item-1",
				householdId: mockCtx.householdId,
				productId: "prod-milk",
				label: "Milk",
				reason: "recipe" as const,
				sourceRecipeId: null,
				quantity: null,
				unit: null,
				isChecked: false,
				addedBy: mockCtx.userId,
				checkedBy: null,
				checkedAt: null,
				createdAt: new Date(),
			};
			vi.spyOn(queries, "updateShoppingItemChecked").mockResolvedValue({
				item: updatedRow,
				changed: true,
			});

			await toggleShoppingItem(mockCtx, "item-1", false);
			expect(pantryServer.upsertPantryItem).not.toHaveBeenCalled();
		});

		it("does not update pantry if item has no productId", async () => {
			const updatedRow = {
				id: "item-2",
				householdId: mockCtx.householdId,
				productId: null,
				label: "Napkins",
				reason: "manual" as const,
				sourceRecipeId: null,
				quantity: null,
				unit: null,
				isChecked: true,
				addedBy: mockCtx.userId,
				checkedBy: mockCtx.userId,
				checkedAt: new Date(),
				createdAt: new Date(),
			};
			vi.spyOn(queries, "updateShoppingItemChecked").mockResolvedValue({
				item: updatedRow,
				changed: true,
			});

			await toggleShoppingItem(mockCtx, "item-2", true);
			expect(pantryServer.upsertPantryItem).not.toHaveBeenCalled();
		});
	});

	describe("clearChecked", () => {
		it("calls deleteCheckedShoppingItems and returns count", async () => {
			vi.spyOn(queries, "deleteCheckedShoppingItems").mockResolvedValue(3);
			const result = await clearChecked(mockCtx);
			expect(result).toEqual({ clearedCount: 3 });
		});
	});
});

describe("toggleShoppingItem — redundant toggles", () => {
	it("does not re-stock the pantry when nothing transitioned", async () => {
		const row = {
			id: "item-1",
			householdId: mockCtx.householdId,
			productId: "prod-milk",
			label: "Milk",
			reason: "recipe" as const,
			sourceRecipeId: null,
			quantity: null,
			unit: null,
			isChecked: true,
			addedBy: mockCtx.userId,
			checkedBy: mockCtx.userId,
			checkedAt: new Date(),
			createdAt: new Date(),
		};
		vi.spyOn(queries, "updateShoppingItemChecked").mockResolvedValue({
			item: row,
			changed: false,
		});
		vi.spyOn(pantryServer, "upsertPantryItem").mockResolvedValue({} as never);

		const res = await toggleShoppingItem(mockCtx, "item-1", true);

		expect(res).toEqual(row);
		// Otherwise every re-check appends another `bought` row to consumption_log.
		expect(pantryServer.upsertPantryItem).not.toHaveBeenCalled();
	});
});
