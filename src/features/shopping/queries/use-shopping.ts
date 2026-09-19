import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { pantryKeys } from "~/features/pantry";
import { recipeKeys } from "~/features/recipes";
import type {
	AddCustomShoppingItemInput,
	AddMissingToShoppingInput,
	ClearCheckedShoppingItemsInput,
	ToggleShoppingItemInput,
} from "../schema";
import {
	addCustomShoppingItemFn,
	addMissingToShoppingFn,
	clearCheckedShoppingItemsFn,
	getShoppingItemsFn,
	toggleShoppingItemFn,
} from "../server/shopping-fns";

import type { ShoppingItemWithProduct } from "../types";

export const shoppingKeys = {
	all: ["shopping"] as const,
	lists: () => [...shoppingKeys.all, "list"] as const,
	list: (householdId: string) =>
		[...shoppingKeys.lists(), householdId] as const,
};

export function useShoppingItems(householdId: string) {
	return useQuery<ShoppingItemWithProduct[]>({
		queryKey: shoppingKeys.list(householdId),
		queryFn: () => getShoppingItemsFn({ data: { householdId } }),
		enabled: Boolean(householdId),
		staleTime: 30_000,
	});
}

export function useAddMissingToShopping() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: AddMissingToShoppingInput) =>
			addMissingToShoppingFn({ data: input }),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: shoppingKeys.all });
			queryClient.invalidateQueries({ queryKey: recipeKeys.all });
		},
	});
}

export function useAddCustomShoppingItem() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: AddCustomShoppingItemInput) =>
			addCustomShoppingItemFn({ data: input }),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: shoppingKeys.all });
		},
	});
}

export function useToggleShoppingItem() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: ToggleShoppingItemInput) =>
			toggleShoppingItemFn({ data: input }),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: shoppingKeys.all });
			// Checking off an item updates pantry item status to in_stock
			queryClient.invalidateQueries({ queryKey: pantryKeys.all });
			queryClient.invalidateQueries({ queryKey: recipeKeys.all });
		},
	});
}

export function useClearCheckedShoppingItems() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: ClearCheckedShoppingItemsInput) =>
			clearCheckedShoppingItemsFn({ data: input }),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: shoppingKeys.all });
		},
	});
}
