/**
 * The recipes feature's client-safe public surface (per D16).
 */

export {
	mealPlanKeys,
	useAddMealPlan,
	useMealPlans,
	useRemoveMealPlan,
} from "./queries/use-meal-plans";
export { useSuggestPantryRecipes } from "./queries/use-pantry-ideas";
export {
	useAutoMapIngredients,
	useMissingSubstitutions,
} from "./queries/use-recipe-ai";
export {
	useImportRecipe,
	useImportRecipeFromText,
} from "./queries/use-recipe-import";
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
	useUpdateRecipe,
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
	type SuggestPantryRecipesInput,
	suggestCandidatesSchema,
	suggestPantryRecipesSchema,
	toggleFavouriteRecipeSchema,
	type UpdateRecipeInput,
	unmapIngredientSchema,
	updateRecipeSchema,
} from "./schema";
export { suggestPantryRecipesFn } from "./server/pantry-ideas-fns";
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
	updateRecipeFn,
} from "./server/recipe-fns";
export { importRecipeFromUrlFn } from "./server/recipe-import-fns";
export type {
	GeneratedRecipeIdea,
	SuggestPantryRecipesResult,
} from "./services/pantry-ideas-service";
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
export { MealPlanView } from "./ui/meal-plan-view";
export { MissingList } from "./ui/missing-list";
export { PantryIdeasModal } from "./ui/pantry-ideas-modal";
export { RecipeCard } from "./ui/recipe-card";
export { RecipeEntryModal } from "./ui/recipe-entry-modal";
export { RecipeImportModal } from "./ui/recipe-import-modal";
export { RecipeList } from "./ui/recipe-list";
export { TonightView } from "./ui/tonight-view";
