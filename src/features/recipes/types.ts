import type { Recipe, RecipeIngredient } from "~/db/schema/recipes";
import type {
	CreateRecipeInput,
	DeleteRecipeInput,
	GetHouseholdReadinessInput,
	GetMissingForRecipeInput,
	ListRecipesInput,
	MapIngredientInput,
	SuggestCandidatesInput,
	ToggleFavouriteRecipeInput,
	UnmapIngredientInput,
} from "./schema";

export type IngredientVerdict =
	| "have"
	| "low"
	| "missing"
	| "expired"
	| "unknown";

export type RecipeReadinessVerdict = "ready" | "almost" | "no";

export type RecipeReadinessItem = {
	recipeId: string;
	title: string;
	prepMinutes: number | null;
	servings: number | null;
	isFavourite: boolean;
	totalIngredients: number;
	requiredCount: number;
	missingCount: number;
	lowCount: number;
	expiredCount: number;
	unknownCount: number;
	verdict: RecipeReadinessVerdict;
};

export type MissingIngredient = {
	ingredientId: string;
	rawText: string;
	productId: string | null;
	productName: string | null;
	isStaple: boolean;
	verdict: IngredientVerdict;
};

export type RecipeIngredientDetail = RecipeIngredient & {
	productName?: string | null;
	productBrand?: string | null;
	productKind?: string | null;
};

export type RecipeWithIngredients = Omit<Recipe, "createdAt" | "updatedAt"> & {
	createdAt: string | Date;
	updatedAt: string | Date;
	ingredients: RecipeIngredientDetail[];
};

export type RecipeSummary = Recipe & {
	ingredientCount: number;
	mappedCount: number;
};

export type {
	CreateRecipeInput,
	DeleteRecipeInput,
	GetHouseholdReadinessInput,
	GetMissingForRecipeInput,
	ListRecipesInput,
	MapIngredientInput,
	SuggestCandidatesInput,
	ToggleFavouriteRecipeInput,
	UnmapIngredientInput,
};
