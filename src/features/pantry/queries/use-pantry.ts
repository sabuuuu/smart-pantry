import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { StockStatus } from "~/db/schema/pantry.ts";
import type { ProductKind } from "~/db/schema/products.ts";
import type { AddPantryItemInput, RemovePantryItemInput } from "../schema";
import {
	addPantryItemFn,
	getPantryFn,
	openPantryItemFn,
	removePantryItemFn,
	searchInShopFn,
	setPantryItemStatusFn,
} from "../server/pantry-fns";

export const pantryKeys = {
	all: ["pantry"] as const,
	lists: () => [...pantryKeys.all, "list"] as const,
	list: (householdId: string, collectionId?: string) =>
		[...pantryKeys.lists(), householdId, collectionId ?? "all"] as const,
	shop: (householdId: string, query: string, kind?: ProductKind) =>
		[...pantryKeys.all, "shop", householdId, query, kind] as const,
};

export function useInShopSearch(
	householdId: string,
	query: string,
	kind?: ProductKind,
) {
	const trimmed = query.trim();

	return useQuery({
		queryKey: pantryKeys.shop(householdId, trimmed, kind),
		queryFn: () =>
			searchInShopFn({
				data: {
					householdId,
					query: trimmed,
					kind,
				},
			}),
		enabled: Boolean(householdId),
		staleTime: 15_000,
	});
}

export function usePantry(householdId: string, collectionId?: string) {
	return useQuery({
		queryKey: pantryKeys.list(householdId, collectionId),
		queryFn: () =>
			getPantryFn({
				data: {
					householdId,
					collectionId,
				},
			}),
		enabled: Boolean(householdId),
		staleTime: 60_000,
	});
}

export function useSetPantryItemStatus() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: {
			householdId: string;
			itemId: string;
			status: StockStatus;
		}) => setPantryItemStatusFn({ data: input }),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: pantryKeys.all });
		},
	});
}

export function useOpenPantryItem() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: {
			householdId: string;
			itemId: string;
			openedAt?: string;
		}) => openPantryItemFn({ data: input }),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: pantryKeys.all });
		},
	});
}

export function useAddPantryItem() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: AddPantryItemInput) => addPantryItemFn({ data: input }),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: pantryKeys.all });
		},
	});
}

export function useRemovePantryItem() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: RemovePantryItemInput) =>
			removePantryItemFn({ data: input }),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: pantryKeys.all });
		},
	});
}
