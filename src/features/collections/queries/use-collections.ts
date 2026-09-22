import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNotify } from "~/shared/hooks/use-notify";
import type {
	AssignProductToCollectionInput,
	CreateCollectionInput,
	DeleteCollectionInput,
	RemoveProductFromCollectionInput,
	UpdateCollectionInput,
} from "../schema";
import {
	assignProductToCollectionFn,
	createCollectionFn,
	deleteCollectionFn,
	getCollectionsFn,
	getProductCollectionsFn,
	removeProductFromCollectionFn,
	updateCollectionFn,
} from "../server/collection-fns";

export const collectionKeys = {
	all: ["collections"] as const,
	list: (householdId: string) => [...collectionKeys.all, householdId] as const,
	productCollections: (householdId: string, productId: string) =>
		[...collectionKeys.all, householdId, "product", productId] as const,
};

export function useCollections(householdId: string) {
	return useQuery({
		queryKey: collectionKeys.list(householdId),
		queryFn: () => getCollectionsFn({ data: { householdId } }),
		enabled: Boolean(householdId),
		staleTime: 60_000,
	});
}

export function useProductCollections(householdId: string, productId: string) {
	return useQuery({
		queryKey: collectionKeys.productCollections(householdId, productId),
		queryFn: () =>
			getProductCollectionsFn({ data: { householdId, productId } }),
		enabled: Boolean(householdId && productId),
		staleTime: 60_000,
	});
}

export function useCreateCollection() {
	const queryClient = useQueryClient();
	const notify = useNotify();

	return useMutation({
		mutationFn: (input: CreateCollectionInput) =>
			createCollectionFn({ data: input }),
		onSuccess: (_data, variables) => {
			notify.success("toast.collectionCreated");
			queryClient.invalidateQueries({
				queryKey: collectionKeys.list(variables.householdId),
			});
		},
		onError: (error) => notify.error(error),
	});
}

export function useUpdateCollection() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: UpdateCollectionInput) =>
			updateCollectionFn({ data: input }),
		onSuccess: (_data, variables) => {
			queryClient.invalidateQueries({
				queryKey: collectionKeys.list(variables.householdId),
			});
		},
	});
}

export function useDeleteCollection() {
	const queryClient = useQueryClient();
	const notify = useNotify();

	return useMutation({
		mutationFn: (input: DeleteCollectionInput) =>
			deleteCollectionFn({ data: input }),
		onSuccess: (_data, variables) => {
			notify.success("toast.collectionDeleted");
			queryClient.invalidateQueries({
				queryKey: collectionKeys.list(variables.householdId),
			});
		},
		onError: (error) => notify.error(error),
	});
}

export function useAssignProductToCollection() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: AssignProductToCollectionInput) =>
			assignProductToCollectionFn({ data: input }),
		onSuccess: (_data, variables) => {
			queryClient.invalidateQueries({ queryKey: ["pantry"] });
			queryClient.invalidateQueries({
				queryKey: collectionKeys.productCollections(
					variables.householdId,
					variables.productId,
				),
			});
		},
	});
}

export function useRemoveProductFromCollection() {
	const queryClient = useQueryClient();
	const notify = useNotify();

	return useMutation({
		mutationFn: (input: RemoveProductFromCollectionInput) =>
			removeProductFromCollectionFn({ data: input }),
		onSuccess: (_data, variables) => {
			notify.success("toast.productRemovedFromCollection");
			queryClient.invalidateQueries({ queryKey: ["pantry"] });
			queryClient.invalidateQueries({
				queryKey: collectionKeys.productCollections(
					variables.householdId,
					variables.productId,
				),
			});
		},
		onError: (error) => notify.error(error),
	});
}
