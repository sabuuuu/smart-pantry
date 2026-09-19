import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
	CreateRecipeInput,
	DeleteRecipeInput,
	ToggleFavouriteRecipeInput,
} from "../schema";
import {
	createRecipeFn,
	deleteRecipeFn,
	getRecipeFn,
	getRecipesFn,
	toggleFavouriteRecipeFn,
} from "../server/recipe-fns";

export const recipeKeys = {
	all: ["recipes"] as const,
	lists: () => [...recipeKeys.all, "list"] as const,
	list: (householdId: string) => [...recipeKeys.lists(), householdId] as const,
	details: () => [...recipeKeys.all, "detail"] as const,
	detail: (householdId: string, recipeId: string) =>
		[...recipeKeys.details(), householdId, recipeId] as const,
};

export function useRecipes(householdId: string) {
	return useQuery({
		queryKey: recipeKeys.list(householdId),
		queryFn: () => getRecipesFn({ data: { householdId } }),
		enabled: Boolean(householdId),
		staleTime: 60_000,
	});
}

export function useRecipe(householdId: string, recipeId: string) {
	return useQuery({
		queryKey: recipeKeys.detail(householdId, recipeId),
		queryFn: () => getRecipeFn({ data: { householdId, recipeId } }),
		enabled: Boolean(householdId && recipeId),
		staleTime: 60_000,
	});
}

export function useCreateRecipe() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: CreateRecipeInput) => createRecipeFn({ data: input }),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: recipeKeys.all });
		},
	});
}

export function useToggleFavouriteRecipe() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: ToggleFavouriteRecipeInput) =>
			toggleFavouriteRecipeFn({ data: input }),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: recipeKeys.all });
		},
	});
}

export function useDeleteRecipe() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: DeleteRecipeInput) => deleteRecipeFn({ data: input }),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: recipeKeys.all });
		},
	});
}
