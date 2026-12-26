import { useMutation, useQueryClient } from "@tanstack/react-query";
import { autoMapRecipeIngredientsFn } from "../server/auto-map-fns";
import { suggestMissingSubstitutionsFn } from "../server/substitutions-fns";
import { recipeKeys } from "./use-recipes";

export function useAutoMapIngredients() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: {
			householdId: string;
			recipeId: string;
			locale: "en" | "fr";
		}) => autoMapRecipeIngredientsFn({ data: input }),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: recipeKeys.all });
		},
	});
}

export function useMissingSubstitutions() {
	return useMutation({
		mutationFn: (input: {
			householdId: string;
			recipeId: string;
			locale: "en" | "fr";
		}) => suggestMissingSubstitutionsFn({ data: input }),
	});
}
