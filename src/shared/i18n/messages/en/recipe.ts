import { type MessageTree, plural } from "../../types";

export const recipe = {
	title: "Recipes",
	subtitle: "Save your go-to dishes and check what's cookable",
	addRecipe: "New recipe",
	emptyTitle: "No recipes yet",
	emptyBody:
		"Add your favorite meals to instantly see if you can cook them tonight.",
	emptyAction: "Add your first recipe",
	modalTitle: "New recipe",
	modalDescription:
		"Enter your dish details and paste or type your ingredients, one per line.",
	titleLabel: "Recipe name",
	titlePlaceholder: "e.g. Pasta al limone",
	prepTimeLabel: "Prep time (minutes)",
	prepTimePlaceholder: "e.g. 15",
	servingsLabel: "Servings",
	servingsPlaceholder: "e.g. 2",
	sourceUrlLabel: "Recipe link (optional)",
	sourceUrlPlaceholder: "https://...",
	ingredientsLabel: "Ingredients (one per line)",
	ingredientsPlaceholder:
		"400g spaghetti\n2 lemons\n50g butter\nparmesan\nsalt\nblack pepper",
	ingredientsHelp:
		"One item per line. Quantities and units are kept just as you type them.",
	instructionsLabel: "Instructions (optional)",
	instructionsPlaceholder:
		"Bring salted water to a boil. Emulsify butter with lemon zest and pasta water…",
	saveRecipe: "Save recipe",
	saving: "Saving…",
	cancel: "Cancel",
	ingredientCount: plural({
		one: "{count} ingredient",
		other: "{count} ingredients",
	}),
	prepMinutes: "{count} min",
	servingsCount: plural({
		one: "{count} serving",
		other: "{count} servings",
	}),
	favourite: "Favorite",
	unfavourite: "Remove from favorites",
	delete: "Delete recipe",
	deleteConfirm: "Are you sure you want to delete this recipe?",
	ready: "Ready to cook",
	missing: plural({
		one: "Missing {count} item",
		other: "Missing {count} items",
	}),
	unmapped: plural({
		one: "{count} ingredient needs mapping",
		other: "{count} ingredients need mapping",
	}),
} satisfies MessageTree;

export type Recipe = typeof recipe;
