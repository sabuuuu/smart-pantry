import { plural } from "../../types";
import type { Shopping } from "../en/shopping";

export const shopping: Shopping = {
	title: "Liste de courses",
	shortTitle: "Courses",
	subtitle: "Articles à acheter en rentrant",
	emptyTitle: "La liste de courses est vide",
	emptyBody:
		"Ajoutez des articles manuellement ou cliquez sur 'Ajouter les manquants' depuis une recette dans Ce soir.",
	addItemPlaceholder: "Ajouter un article (ex. Lait, Œufs)…",
	add: "Ajouter",
	clearChecked: "Effacer les cochés",
	clearing: "Suppression…",
	reasonRecipe: "Recette : {recipe}",
	reasonManual: "Manuel",
	reasonLowStock: "Stock bas",
	reasonOut: "En rupture",
	pantryUpdated: "Ajouté au garde-manger",
	itemCount: plural({
		one: "{count} article",
		other: "{count} articles",
	}),
	toBuy: "À acheter",
	completed: "Terminé",
	itemAdded: "Article ajouté à la liste",
	groupNone: "Liste",
	groupLocation: "Lieu",
	groupCategory: "Catégorie",
	groupOther: "Autre",
	weekMissingAdded: "Manquants de la semaine ajoutés",
	smartParsePlaceholder: "ex. lait, 2 citrons, essuie-tout",
	smartParseAdded: "{count} article(s) ajouté(s) à la liste",
	smartParseError: "Impossible d'analyser pour le moment.",
};
