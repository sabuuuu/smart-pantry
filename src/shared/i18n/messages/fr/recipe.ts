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
	mappingTitle: "Associer les ingrédients",
	mappingDescription:
		"Liez chaque ingrédient à un produit de votre catalogue pour que l'application sache ce que vous avez.",
	mapAction: "Associer",
	mapped: "Associé",
	unmappedBadge: "À associer",
	unlink: "Dissocier",
	change: "Modifier",
	suggestedMatches: "Suggestions",
	searchCatalog: "Rechercher dans le catalogue",
	searchCatalogPlaceholder: "Rechercher des produits comestibles…",
	noCandidates:
		"Aucune suggestion trouvée. Recherchez dans le catalogue ci-dessus.",
	allMapped:
		"Tous les ingrédients sont associés ! Cette recette est prête pour les vérifications.",
	mappingProgress: "{mapped} sur {total} associés",
	close: "Terminé",
	tonightTitle: "Ce soir",
	tonightSubtitle:
		"Ce que vous pouvez cuisiner avec ce qu'il y a dans votre garde-manger",
	allFilter: "Tout",
	quickFilter: "≤ 30 min",
	readyGroup: "Prêt à cuisiner",
	almostGroup: "Presque prêt (1–2 articles manquants)",
	noGroup: "Courses nécessaires (3+ articles)",
	addAllToShopping: "Ajouter les manquants aux courses",
	addingToShopping: "Ajout aux courses…",
	addedToShopping: "Ajouté aux courses",
	missingIngredients: "Ingrédients manquants",
	allInStock: "Tous les ingrédients requis sont en stock !",
	viewRecipe: "Voir la recette",
	tonightEmptyTitle: "Aucune recette pour ce soir",
	tonightEmptyBody:
		"Ajoutez des recettes et associez leurs ingrédients pour voir ce que vous pouvez cuisiner ce soir.",
};
