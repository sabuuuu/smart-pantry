import {
	type QueryClient,
	useMutation,
	useQuery,
	useQueryClient,
} from "@tanstack/react-query";
import type { StockStatus } from "~/db/schema/pantry.ts";
import type { ProductKind } from "~/db/schema/products.ts";
import { useNotify } from "~/shared/hooks/use-notify";
import type { AddPantryItemInput, RemovePantryItemInput } from "../schema";
import {
	addPantryItemFn,
	getPantryFn,
	openPantryItemFn,
	removePantryItemFn,
	searchInShopFn,
	setPantryItemStatusFn,
} from "../server/pantry-fns";

/**
 * Mutation keys are needed so a mutation paused offline can be matched back to
 * its `mutationFn` after a reload — a dehydrated mutation carries no function.
 */
export const pantryMutationKeys = {
	setStatus: ["pantry", "setStatus"] as const,
};

/** Called once at client start, so persisted mutations know what to re-run. */
export function registerPantryMutationDefaults(queryClient: QueryClient) {
	queryClient.setMutationDefaults(pantryMutationKeys.setStatus, {
		mutationFn: (input: SetStatusInput) =>
			setPantryItemStatusFn({ data: input }),
	});
}

export type SetStatusInput = {
	householdId: string;
	itemId: string;
	status: StockStatus;
};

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
	const notify = useNotify();

	return useMutation({
		mutationKey: pantryMutationKeys.setStatus,
		mutationFn: (input: SetStatusInput) =>
			setPantryItemStatusFn({ data: input }),
		// Offline the mutation pauses, so without this the tap does nothing
		// visible — the one interaction most likely to happen on a commute.
		onMutate: async (input) => {
			await queryClient.cancelQueries({ queryKey: pantryKeys.all });
			const previous = queryClient.getQueriesData({ queryKey: pantryKeys.all });

			for (const [key, data] of previous) {
				if (!Array.isArray(data)) continue;
				queryClient.setQueryData(
					key,
					data.map((row) =>
						isPantryRow(row) && row.item.id === input.itemId
							? { ...row, item: { ...row.item, status: input.status } }
							: row,
					),
				);
			}

			return { previous };
		},
		onError: (_error, _input, context) => {
			notify.error(_error);
			for (const [key, data] of context?.previous ?? []) {
				queryClient.setQueryData(key, data);
			}
		},
		onSettled: () => {
			queryClient.invalidateQueries({ queryKey: pantryKeys.all });
		},
	});
}

function isPantryRow(
	row: unknown,
): row is { item: { id: string; status: StockStatus } } {
	return (
		typeof row === "object" &&
		row !== null &&
		"item" in row &&
		typeof (row as { item: unknown }).item === "object"
	);
}

export function useOpenPantryItem() {
	const queryClient = useQueryClient();
	const notify = useNotify();

	return useMutation({
		mutationFn: (input: {
			householdId: string;
			itemId: string;
			openedAt?: string;
		}) => openPantryItemFn({ data: input }),
		onSuccess: () => {
			notify.success("toast.pantryItemOpened");
			queryClient.invalidateQueries({ queryKey: pantryKeys.all });
		},
		onError: (error) => notify.error(error),
	});
}

export function useAddPantryItem() {
	const queryClient = useQueryClient();
	const notify = useNotify();

	return useMutation({
		mutationFn: (input: AddPantryItemInput) => addPantryItemFn({ data: input }),
		onSuccess: () => {
			notify.success("toast.pantryItemAdded");
			queryClient.invalidateQueries({ queryKey: pantryKeys.all });
		},
		onError: (error) => notify.error(error),
	});
}

export function useRemovePantryItem() {
	const queryClient = useQueryClient();
	const notify = useNotify();

	return useMutation({
		mutationFn: (input: RemovePantryItemInput) =>
			removePantryItemFn({ data: input }),
		onSuccess: () => {
			notify.success("toast.pantryItemRemoved");
			queryClient.invalidateQueries({ queryKey: pantryKeys.all });
		},
		onError: (error) => notify.error(error),
	});
}
