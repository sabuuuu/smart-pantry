import {
	type QueryClient,
	useMutation,
	useQuery,
	useQueryClient,
} from "@tanstack/react-query";
import type { StockStatus } from "~/db/schema/pantry.ts";
import type { ProductKind } from "~/db/schema/products.ts";
import { useNotify } from "~/shared/hooks/use-notify";
import type {
	AddPantryItemInput,
	ApplyCookedChangesInput,
	ClosePantryItemInput,
	RemovePantryItemInput,
	UpdatePantryItemDetailsInput,
	UpdatePantryItemQuantityInput,
} from "../schema";
import {
	addPantryItemFn,
	applyCookedChangesFn,
	closePantryItemFn,
	getPantryFn,
	openPantryItemFn,
	removePantryItemFn,
	searchInShopFn,
	setPantryItemStatusFn,
	updatePantryItemDetailsFn,
	updatePantryItemQuantityFn,
} from "../server/pantry-fns";
import type { PantryItemDetail } from "../types";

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

export function useSetPantryItemStatus(options?: {
	suppressOutToast?: boolean;
}) {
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
						isPantryItem(row) && row.id === input.itemId
							? { ...row, status: input.status }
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
		onSuccess: (_data, input) => {
			if (input.status === "out" && options?.suppressOutToast) return;
			notify.success(STATUS_TOAST[input.status]);
		},
		onSettled: () => {
			queryClient.invalidateQueries({ queryKey: pantryKeys.all });
		},
	});
}

/** Confirms which way the switch went — the row itself only shows the result. */
const STATUS_TOAST = {
	in_stock: "toast.markedInStock",
	low: "toast.markedLow",
	out: "toast.markedOut",
} as const;

/**
 * `pantryKeys.all` also covers the in-shop cache, whose rows are a different
 * shape and carry no `id` — they are skipped here and refreshed by the
 * invalidation in `onSettled`.
 */
function isPantryItem(row: unknown): row is PantryItemDetail {
	return (
		typeof row === "object" && row !== null && "id" in row && "status" in row
	);
}

export function useUpdatePantryItemQuantity() {
	const queryClient = useQueryClient();
	const notify = useNotify();

	return useMutation({
		mutationFn: (input: UpdatePantryItemQuantityInput) =>
			updatePantryItemQuantityFn({ data: input }),
		onSuccess: () => {
			notify.success("pantry.quantitySaved");
			queryClient.invalidateQueries({ queryKey: pantryKeys.all });
		},
		onError: (error) => notify.error(error),
	});
}

export function useUpdatePantryItemDetails() {
	const queryClient = useQueryClient();
	const notify = useNotify();

	return useMutation({
		mutationFn: (input: UpdatePantryItemDetailsInput) =>
			updatePantryItemDetailsFn({ data: input }),
		onSuccess: () => {
			notify.success("pantry.itemUpdated");
			queryClient.invalidateQueries({ queryKey: pantryKeys.all });
		},
		onError: (error) => notify.error(error),
	});
}

export function useApplyCookedChanges() {
	const queryClient = useQueryClient();
	const notify = useNotify();

	return useMutation({
		mutationFn: (input: ApplyCookedChangesInput) =>
			applyCookedChangesFn({ data: input }),
		onSuccess: () => {
			notify.success("pantry.cookedUpdated");
			queryClient.invalidateQueries({ queryKey: pantryKeys.all });
		},
		onError: (error) => notify.error(error),
	});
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

/** The other half of `useOpenPantryItem` — see `closeItem` for why it exists. */
export function useClosePantryItem() {
	const queryClient = useQueryClient();
	const notify = useNotify();

	return useMutation({
		mutationFn: (input: ClosePantryItemInput) =>
			closePantryItemFn({ data: input }),
		onSuccess: () => {
			notify.success("toast.pantryItemClosed");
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
