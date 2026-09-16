import { plural } from "../../types";
import type { Recipe } from "../en/recipe";

export const recipe: Recipe = {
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
