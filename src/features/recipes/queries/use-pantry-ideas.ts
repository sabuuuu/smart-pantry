import { useMutation } from "@tanstack/react-query";
import { suggestPantryRecipesFn } from "../server/pantry-ideas-fns";

export function useSuggestPantryRecipes() {
	return useMutation({
		mutationFn: (input: {
			householdId: string;
			maxMinutes?: number;
			prioritizeExpiring?: boolean;
			locale?: "en" | "fr";
		}) => suggestPantryRecipesFn({ data: input }),
	});
}
