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
	modalDescription: "Nommez le plat, puis ajoutez une ligne par ingrédient.",
	titleLabel: "Nom de la recette",
	titlePlaceholder: "ex. Pâtes au citron",
	prepTimeLabel: "Temps de préparation (minutes)",
	prepTimePlaceholder: "ex. 15",
	servingsLabel: "Portions",
	servingsPlaceholder: "ex. 2",
	sourceUrlLabel: "Lien de la recette (optionnel)",
	sourceUrlPlaceholder: "https://...",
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
	ingredientsLabel: "Ingrédients",
	ingredientsHint: "Une ligne par ingrédient. Quantité et unité facultatives.",
	ingredientName: "Ingrédient",
	ingredientNamePlaceholder: "Farine",
	ingredientQuantity: "Qté",
	ingredientQuantityPlaceholder: "200",
	ingredientUnit: "Unité",
	ingredientUnitPlaceholder: "g",
	ingredientOptional: "Facultatif",
	ingredientOptionalHint:
		"Un ingrédient facultatif ne compte jamais comme manquant",
	addIngredientRow: "Ajouter un ingrédient",
	removeIngredientRow: "Retirer l'ingrédient",
	ingredientsRequired: "Ajoutez au moins un ingrédient",
	importUrl: "Importer depuis un lien",
	importUrlTitle: "Importer une recette",
	importUrlDescription:
		"Collez le lien d'une recette. Les ingrédients et étapes seront extraits automatiquement.",
	importUrlPlaceholder: "https://www.exemple.fr/recette...",
	importUrlHint:
		"Fonctionne au mieux avec les sites de recettes. Les liens Instagram, TikTok et YouTube ne sont généralement pas lisibles — ajoutez ces recettes à la main.",
	importing: "Importation en cours…",
	importAction: "Importer",
	importSuccess: "Recette importée avec succès",
	importErrorInvalidUrl: "Veuillez entrer une URL valide (https://…)",
	importErrorFetchFailed:
		"Impossible de récupérer la page. Vérifiez le lien ou saisissez la recette manuellement.",
	importErrorNoRecipe:
		"Aucune recette trouvée à cette adresse. Vous pouvez la saisir manuellement.",
	importErrorRateLimited:
		"Trop de requêtes. Veuillez patienter un instant avant de réessayer.",
	aliasLearned: "Équivalence enregistrée pour vos prochaines recettes",
	ideasAction: "Cuisiner avec mon stock",
	ideasTitle: "Que cuisiner avec ce que j'ai ?",
	ideasDescription:
		"Idées de plats générées par IA à partir des produits comestibles de votre garde-manger.",
	ideasQuickOnly: "≤ 30 min",
	ideasPrioritizeExpiring: "Produits bientôt périmés d'abord",
	ideasGenerate: "Générer des idées",
	ideasRegenerate: "Régénérer",
	ideasGenerating: "Création de recettes…",
	ideasUsedExpiring: "Anti-gaspi :",
	ideasMissingExtras: "Extras optionnels :",
	ideasSave: "Enregistrer",
	ideasSaved: "Recette enregistrée",
	ideasEmptyPrompt:
		"Appuyez sur générer pour obtenir 3 idées de repas avec votre stock.",
	ideasErrorNoStock:
		"Ajoutez d'abord quelques produits comestibles à votre garde-manger.",
	ideasErrorRateLimited:
		"Trop de requêtes. Veuillez patienter une minute avant de réessayer.",
	ideasErrorFailed:
		"Impossible de générer des idées pour le moment. Réessayez bientôt.",
	ideasPantryCount: "Basé sur {count} produit(s) en stock",
	ideasExpiringCount: "{count} bientôt périmé(s)",
	foldersLabel: "Dossiers",
	assignFoldersTitle: "Dossiers de recettes",
	emptyFolderTitle: "Aucune recette dans ce dossier",
	emptyFolderBody: "Assignez des recettes à ce dossier avec l'icône dossier.",
};
