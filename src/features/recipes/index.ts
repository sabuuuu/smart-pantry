/**
 * The recipes feature's client-safe public surface (per D16).
 */

export {
	recipeKeys,
	useCreateRecipe,
	useDeleteRecipe,
	useRecipe,
	useRecipes,
	useToggleFavouriteRecipe,
} from "./queries/use-recipes";

export {
	createRecipeSchema,
	deleteRecipeSchema,
	listRecipesSchema,
	toggleFavouriteRecipeSchema,
} from "./schema";

export {
	createRecipeFn,
	deleteRecipeFn,
	getRecipeFn,
	getRecipesFn,
	toggleFavouriteRecipeFn,
} from "./server/recipe-fns";

export type {
	CreateRecipeInput,
	DeleteRecipeInput,
	ListRecipesInput,
	RecipeSummary,
	RecipeWithIngredients,
	ToggleFavouriteRecipeInput,
} from "./types";

export { RecipeEntryModal } from "./ui/recipe-entry-modal";
export { RecipeList } from "./ui/recipe-list";
