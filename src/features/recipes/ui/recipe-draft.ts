import type { RecipeWithIngredients } from "../types";
import { emptyIngredient, type IngredientDraft } from "../ui/ingredient-rows";

function stripQuantityPrefix(
	rawText: string,
	quantity: string | null,
	unit: string | null,
): string {
	let name = rawText.trim();
	if (quantity) {
		const trimmed = quantity.replace(/\.00$/, "");
		if (name.startsWith(trimmed)) name = name.slice(trimmed.length).trim();
		else if (name.startsWith(quantity))
			name = name.slice(quantity.length).trim();
	}
	if (unit && name.toLowerCase().startsWith(unit.toLowerCase())) {
		name = name.slice(unit.length).trim();
	}
	return name || rawText.trim();
}

export function toIngredientDrafts(
	recipe: RecipeWithIngredients,
): IngredientDraft[] {
	if (recipe.ingredients.length === 0) return [emptyIngredient()];
	return recipe.ingredients.map((ing) => ({
		id: ing.id,
		name: stripQuantityPrefix(ing.rawText, ing.quantity, ing.unit),
		quantity: ing.quantity ? ing.quantity.replace(/\.00$/, "") : "",
		unit: ing.unit ?? "",
		optional: ing.optional,
		productId: ing.productId,
	}));
}
