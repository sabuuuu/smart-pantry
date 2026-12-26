import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNotify } from "~/shared/hooks/use-notify";
import type { ImportRecipeInput } from "../schema";
import {
	importRecipeFromTextFn,
	importRecipeFromUrlFn,
} from "../server/recipe-import-fns";
import type { ImportRecipeResult } from "../services/recipe-import-service";
import { recipeKeys } from "./use-recipes";

export function useImportRecipe() {
	const queryClient = useQueryClient();
	const notify = useNotify();

	return useMutation<ImportRecipeResult, Error, ImportRecipeInput>({
		mutationFn: (input) => importRecipeFromUrlFn({ data: input }),
		onSuccess: (_data, variables) => {
			queryClient.invalidateQueries({
				queryKey: recipeKeys.list(variables.householdId),
			});
			queryClient.invalidateQueries({
				queryKey: recipeKeys.all,
			});
			notify.success("recipe.importSuccess");
		},
		onError: (error) => {
			notify.error(error);
		},
	});
}

export function useImportRecipeFromText() {
	const queryClient = useQueryClient();
	const notify = useNotify();

	return useMutation<
		ImportRecipeResult,
		Error,
		{ householdId: string; text: string }
	>({
		mutationFn: (input) => importRecipeFromTextFn({ data: input }),
		onSuccess: (_data, variables) => {
			queryClient.invalidateQueries({
				queryKey: recipeKeys.list(variables.householdId),
			});
			queryClient.invalidateQueries({
				queryKey: recipeKeys.all,
			});
			notify.success("recipe.importSuccess");
		},
		onError: (error) => {
			notify.error(error);
		},
	});
}
