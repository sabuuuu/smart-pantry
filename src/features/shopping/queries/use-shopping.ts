import {
	type QueryClient,
	useMutation,
	useQuery,
	useQueryClient,
} from "@tanstack/react-query";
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

/** See `registerPantryMutationDefaults` — same reason: paused mutations carry no fn. */
export const shoppingMutationKeys = {
	toggle: ["shopping", "toggle"] as const,
};

export function registerShoppingMutationDefaults(queryClient: QueryClient) {
	queryClient.setMutationDefaults(shoppingMutationKeys.toggle, {
		mutationFn: (input: ToggleShoppingItemInput) =>
			toggleShoppingItemFn({ data: input }),
	});
}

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
		mutationKey: shoppingMutationKeys.toggle,
		mutationFn: (input: ToggleShoppingItemInput) =>
			toggleShoppingItemFn({ data: input }),
		// Ticking items off happens in the shop, which is where the signal is
		// worst. Offline the mutation pauses, so the row must tick immediately.
		onMutate: async (input) => {
			await queryClient.cancelQueries({ queryKey: shoppingKeys.all });
			const previous = queryClient.getQueriesData({
				queryKey: shoppingKeys.all,
			});

			for (const [key, data] of previous) {
				if (!Array.isArray(data)) continue;
				queryClient.setQueryData(
					key,
					data.map((row) =>
						isShoppingRow(row) && row.id === input.itemId
							? { ...row, isChecked: input.isChecked }
							: row,
					),
				);
			}

			return { previous };
		},
		onError: (_error, _input, context) => {
			for (const [key, data] of context?.previous ?? []) {
				queryClient.setQueryData(key, data);
			}
		},
		onSettled: () => {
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

function isShoppingRow(
	row: unknown,
): row is { id: string; isChecked: boolean } {
	return typeof row === "object" && row !== null && "id" in row;
}
