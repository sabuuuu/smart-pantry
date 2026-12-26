import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNotify } from "~/shared/hooks/use-notify";
import type { CreateCustomProductInput } from "../schema";
import { suggestProductDefaultsFn } from "../server/product-defaults-fns";
import {
	createCustomProductFn,
	getStaplesFn,
	searchProductsFn,
} from "../server/product-fns";
import type { ProductKind } from "../types";

export const productKeys = {
	all: ["products"] as const,
	search: (householdId: string, query: string, kind?: ProductKind) =>
		[...productKeys.all, "search", householdId, query, kind] as const,
	staples: (householdId: string, kind?: ProductKind) =>
		[...productKeys.all, "staples", householdId, kind] as const,
};

export function useProductSearch(
	householdId: string,
	query: string,
	kind?: ProductKind,
) {
	const trimmed = query.trim();

	return useQuery({
		queryKey: productKeys.search(householdId, trimmed, kind),
		queryFn: () =>
			searchProductsFn({
				data: {
					householdId,
					query: trimmed,
					kind,
				},
			}),
		enabled: Boolean(householdId && trimmed.length >= 1),
		staleTime: 30_000,
	});
}

export function useStaples(householdId: string, kind?: ProductKind) {
	return useQuery({
		queryKey: productKeys.staples(householdId, kind),
		queryFn: () =>
			getStaplesFn({
				data: {
					householdId,
					kind,
				},
			}),
		enabled: Boolean(householdId),
		staleTime: 60_000,
	});
}

export function useCreateCustomProduct() {
	const queryClient = useQueryClient();
	const notify = useNotify();

	return useMutation({
		mutationFn: (input: CreateCustomProductInput) =>
			createCustomProductFn({ data: input }),
		onSuccess: () => {
			notify.success("toast.productCreated");
			// Real keys are ["products","search",...] / ["products","staples",...].
			// Prefixing with householdId compared index 1 against "search" and
			// matched nothing, so a new custom product never appeared in the list.
			queryClient.invalidateQueries({ queryKey: productKeys.all });
		},
		onError: (error) => notify.error(error),
	});
}

export function useSuggestProductDefaults() {
	return useMutation({
		mutationFn: (input: {
			householdId: string;
			name: string;
			brand?: string;
			locale: "en" | "fr";
		}) => suggestProductDefaultsFn({ data: input }),
	});
}
