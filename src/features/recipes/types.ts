import type { Recipe, RecipeIngredient } from "~/db/schema/recipes";
import type {
	CreateRecipeInput,
	DeleteRecipeInput,
	ListRecipesInput,
	ToggleFavouriteRecipeInput,
} from "./schema";

export type RecipeWithIngredients = Recipe & {
	ingredients: RecipeIngredient[];
};

export type RecipeSummary = Recipe & {
	ingredientCount: number;
	mappedCount: number;
};

export type {
	CreateRecipeInput,
	DeleteRecipeInput,
	ListRecipesInput,
	ToggleFavouriteRecipeInput,
};
