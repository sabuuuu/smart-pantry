import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
	AssignRecipeToCollectionInput,
	RemoveRecipeFromCollectionInput,
} from "../schema";
import {
	assignRecipeToCollectionFn,
	getRecipeCollectionMapFn,
	getRecipeCollectionsFn,
	removeRecipeFromCollectionFn,
} from "../server/collection-recipe-fns";
import { collectionKeys } from "./use-collections";

export const collectionRecipeKeys = {
	all: (householdId: string) =>
		[...collectionKeys.all, householdId, "recipe-map"] as const,
	recipe: (householdId: string, recipeId: string) =>
		[...collectionKeys.all, householdId, "recipe", recipeId] as const,
};

export function useRecipeCollectionMap(householdId: string) {
	return useQuery({
		queryKey: collectionRecipeKeys.all(householdId),
		queryFn: () => getRecipeCollectionMapFn({ data: { householdId } }),
		enabled: Boolean(householdId),
		staleTime: 60_000,
	});
}

export function useRecipeCollections(householdId: string, recipeId: string) {
	return useQuery({
		queryKey: collectionRecipeKeys.recipe(householdId, recipeId),
		queryFn: () => getRecipeCollectionsFn({ data: { householdId, recipeId } }),
		enabled: Boolean(householdId && recipeId),
		staleTime: 60_000,
	});
}

export function useAssignRecipeToCollection() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: AssignRecipeToCollectionInput) =>
			assignRecipeToCollectionFn({ data: input }),
		onSuccess: (_data, variables) => {
			queryClient.invalidateQueries({
				queryKey: collectionRecipeKeys.all(variables.householdId),
			});
			queryClient.invalidateQueries({
				queryKey: collectionRecipeKeys.recipe(
					variables.householdId,
					variables.recipeId,
				),
			});
		},
	});
}

export function useRemoveRecipeFromCollection() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: RemoveRecipeFromCollectionInput) =>
			removeRecipeFromCollectionFn({ data: input }),
		onSuccess: (_data, variables) => {
			queryClient.invalidateQueries({
				queryKey: collectionRecipeKeys.all(variables.householdId),
			});
			queryClient.invalidateQueries({
				queryKey: collectionRecipeKeys.recipe(
					variables.householdId,
					variables.recipeId,
				),
			});
		},
	});
}
