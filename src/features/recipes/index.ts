/**
 * The recipes feature's client-safe public surface (per D16).
 */

export { useImportRecipe } from "./queries/use-recipe-import";
export {
	recipeKeys,
	useCreateRecipe,
	useDeleteRecipe,
	useHouseholdReadiness,
	useIngredientCandidates,
	useMapIngredient,
	useMissingForRecipe,
	useRecipe,
	useRecipes,
	useToggleFavouriteRecipe,
	useUnmapIngredient,
} from "./queries/use-recipes";

export {
	createRecipeSchema,
	deleteRecipeSchema,
	getHouseholdReadinessSchema,
	getMissingForRecipeSchema,
	type ImportRecipeInput,
	importRecipeSchema,
	listRecipesSchema,
	mapIngredientSchema,
	suggestCandidatesSchema,
	toggleFavouriteRecipeSchema,
	unmapIngredientSchema,
} from "./schema";

export {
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
} from "./server/recipe-fns";
export { importRecipeFromUrlFn } from "./server/recipe-import-fns";

export type {
	CreateRecipeInput,
	DeleteRecipeInput,
	GetHouseholdReadinessInput,
	GetMissingForRecipeInput,
	IngredientVerdict,
	ListRecipesInput,
	MapIngredientInput,
	MissingIngredient,
	RecipeIngredientDetail,
	RecipeReadinessItem,
	RecipeReadinessVerdict,
	RecipeSummary,
	RecipeWithIngredients,
	SuggestCandidatesInput,
	ToggleFavouriteRecipeInput,
	UnmapIngredientInput,
} from "./types";

export { IngredientMappingModal } from "./ui/ingredient-mapping-modal";
export { IngredientMappingRow } from "./ui/ingredient-mapping-row";
export { MissingList } from "./ui/missing-list";
export { RecipeCard } from "./ui/recipe-card";
export { RecipeEntryModal } from "./ui/recipe-entry-modal";
export { RecipeImportModal } from "./ui/recipe-import-modal";
export { RecipeList } from "./ui/recipe-list";
export { TonightView } from "./ui/tonight-view";
