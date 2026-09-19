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

export {
	createRecipe,
	getIngredientCandidates,
	getRecipe,
	listRecipes,
	mapIngredient,
	parseIngredientLines,
	removeRecipe,
	toggleFavourite,
	unmapIngredient,
} from "./services/recipe-service";
