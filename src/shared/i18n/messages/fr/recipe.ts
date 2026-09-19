import { plural } from "../../types";
import type { Recipe } from "../en/recipe";

export const recipe: Recipe = {
	title: "Recettes",
	subtitle: "Enregistrez vos plats préférés et vérifiez ce qui est prêt",
	addRecipe: "Nouvelle recette",
	emptyTitle: "Aucune recette pour l'instant",
	emptyBody:
		"Ajoutez vos plats du quotidien pour savoir instantanément ce que vous pouvez cuisiner ce soir.",
	emptyAction: "Ajouter ma première recette",
	modalTitle: "Nouvelle recette",
	modalDescription:
		"Renseignez les détails du plat et collez vos ingrédients, un par ligne.",
	titleLabel: "Nom de la recette",
	titlePlaceholder: "ex. Pâtes au citron",
	prepTimeLabel: "Temps de préparation (minutes)",
	prepTimePlaceholder: "ex. 15",
	servingsLabel: "Portions",
	servingsPlaceholder: "ex. 2",
	sourceUrlLabel: "Lien de la recette (optionnel)",
	sourceUrlPlaceholder: "https://...",
	ingredientsLabel: "Ingrédients (un par ligne)",
	ingredientsPlaceholder:
		"400g de spaghettis\n2 citrons\n50g de beurre\nparmesan\nsel\npoivre noir",
	ingredientsHelp:
		"Un ingrédient par ligne. Les quantités et unités sont conservées telles quelles.",
	instructionsLabel: "Instructions (optionnel)",
	instructionsPlaceholder:
		"Porter l'eau salée à ébullition. Émulsionner le beurre avec le zeste de citron et l'eau des pâtes…",
	saveRecipe: "Enregistrer la recette",
	saving: "Enregistrement…",
	cancel: "Annuler",
	ingredientCount: plural({
		one: "{count} ingrédient",
		other: "{count} ingrédients",
	}),
	prepMinutes: "{count} min",
	servingsCount: plural({
		one: "{count} portion",
		other: "{count} portions",
	}),
	favourite: "Favori",
	unfavourite: "Retirer des favoris",
	delete: "Supprimer la recette",
	deleteConfirm: "Êtes-vous sûr de vouloir supprimer cette recette ?",
	ready: "Prêt à cuisiner",
	// French counts 0 as singular; Intl.PluralRules handles that, not us.
	missing: plural({
		one: "Il manque {count} article",
		other: "Il manque {count} articles",
	}),
	unmapped: plural({
		one: "{count} ingrédient à associer",
		other: "{count} ingrédients à associer",
	}),
};
