/**
 * The recipes feature's server-side public surface (per D16).
 */

export {
	findHouseholdReadiness,
	findRecipeMissingIngredients,
} from "./db/readiness-queries";

export {
	deleteRecipeById,
	findRecipeById,
	findRecipesByHousehold,
	insertRecipeWithIngredients,
	updateRecipeFavourite,
	updateRecipeIngredientProduct,
} from "./db/recipe-queries";

export {
	computeIngredientVerdict,
	computeRecipeVerdict,
	getHouseholdReadiness,
	getMissingForRecipe,
} from "./services/readiness-service";
export { importRecipeFromUrl } from "./services/recipe-import-service";
export {
	composeIngredientLine,
	createRecipe,
	getIngredientCandidates,
	getRecipe,
	listRecipes,
	mapIngredient,
	removeRecipe,
	toggleFavourite,
	unmapIngredient,
} from "./services/recipe-service";
