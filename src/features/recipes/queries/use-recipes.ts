import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNotify } from "~/shared/hooks/use-notify";
import type {
	CreateRecipeInput,
	DeleteRecipeInput,
	MapIngredientInput,
	ToggleFavouriteRecipeInput,
	UnmapIngredientInput,
	UpdateRecipeInput,
} from "../schema";
import {
	createRecipeFn,
	deleteRecipeFn,
	getHouseholdReadinessFn,
	getMissingForRecipeFn,
	getRecipeFn,
	getRecipesFn,
	mapIngredientFn,
	suggestCandidatesFn,
	toggleFavouriteRecipeFn,
	unmapIngredientFn,
	updateRecipeFn,
} from "../server/recipe-fns";

export const recipeKeys = {
	all: ["recipes"] as const,
	lists: () => [...recipeKeys.all, "list"] as const,
	list: (householdId: string) => [...recipeKeys.lists(), householdId] as const,
	details: () => [...recipeKeys.all, "detail"] as const,
	detail: (householdId: string, recipeId: string) =>
		[...recipeKeys.details(), householdId, recipeId] as const,
	candidates: (householdId: string, rawText: string) =>
		[...recipeKeys.all, "candidates", householdId, rawText] as const,
	readiness: (householdId: string, maxMinutes?: number) =>
		[...recipeKeys.all, "readiness", householdId, maxMinutes ?? "all"] as const,
	missing: (householdId: string, recipeId: string) =>
		[...recipeKeys.all, "missing", householdId, recipeId] as const,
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

export function useIngredientCandidates(
	householdId: string,
	rawText: string,
	enabled = true,
) {
	const trimmed = rawText.trim();
	return useQuery({
		queryKey: recipeKeys.candidates(householdId, trimmed),
		queryFn: () =>
			suggestCandidatesFn({
				data: {
					householdId,
					rawText: trimmed,
				},
			}),
		enabled: Boolean(householdId && trimmed && enabled),
		staleTime: 30_000,
	});
}

export function useHouseholdReadiness(
	householdId: string,
	options: { maxMinutes?: number } = {},
) {
	return useQuery({
		queryKey: recipeKeys.readiness(householdId, options.maxMinutes),
		queryFn: () =>
			getHouseholdReadinessFn({
				data: {
					householdId,
					maxMinutes: options.maxMinutes,
				},
			}),
		enabled: Boolean(householdId),
		staleTime: 30_000,
	});
}

export function useMissingForRecipe(
	householdId: string,
	recipeId: string,
	enabled = true,
) {
	return useQuery({
		queryKey: recipeKeys.missing(householdId, recipeId),
		queryFn: () =>
			getMissingForRecipeFn({
				data: {
					householdId,
					recipeId,
				},
			}),
		enabled: Boolean(householdId && recipeId && enabled),
		staleTime: 30_000,
	});
}

export function useCreateRecipe() {
	const queryClient = useQueryClient();
	const notify = useNotify();

	return useMutation({
		mutationFn: (input: CreateRecipeInput) => createRecipeFn({ data: input }),
		onSuccess: () => {
			notify.success("toast.recipeCreated");
			queryClient.invalidateQueries({ queryKey: recipeKeys.all });
		},
		onError: (error) => notify.error(error),
	});
}

export function useUpdateRecipe() {
	const queryClient = useQueryClient();
	const notify = useNotify();

	return useMutation({
		mutationFn: (input: UpdateRecipeInput) => updateRecipeFn({ data: input }),
		onSuccess: () => {
			notify.success("recipe.recipeUpdated");
			queryClient.invalidateQueries({ queryKey: recipeKeys.all });
		},
		onError: (error) => notify.error(error),
	});
}

export function useToggleFavouriteRecipe() {
	const queryClient = useQueryClient();
	const notify = useNotify();

	return useMutation({
		mutationFn: (input: ToggleFavouriteRecipeInput) =>
			toggleFavouriteRecipeFn({ data: input }),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: recipeKeys.all });
		},
		onError: (error) => notify.error(error),
	});
}

export function useDeleteRecipe() {
	const queryClient = useQueryClient();
	const notify = useNotify();

	return useMutation({
		mutationFn: (input: DeleteRecipeInput) => deleteRecipeFn({ data: input }),
		onSuccess: () => {
			notify.success("toast.recipeDeleted");
			queryClient.invalidateQueries({ queryKey: recipeKeys.all });
		},
		onError: (error) => notify.error(error),
	});
}

export function useMapIngredient() {
	const queryClient = useQueryClient();
	const notify = useNotify();

	return useMutation({
		mutationFn: (input: MapIngredientInput) => mapIngredientFn({ data: input }),
		onSuccess: () => {
			notify.success("toast.ingredientMapped");
			queryClient.invalidateQueries({ queryKey: recipeKeys.all });
		},
		onError: (error) => notify.error(error),
	});
}

export function useUnmapIngredient() {
	const queryClient = useQueryClient();
	const notify = useNotify();

	return useMutation({
		mutationFn: (input: UnmapIngredientInput) =>
			unmapIngredientFn({ data: input }),
		onSuccess: () => {
			notify.success("toast.ingredientUnmapped");
			queryClient.invalidateQueries({ queryKey: recipeKeys.all });
		},
		onError: (error) => notify.error(error),
	});
}
