/**
 * Cleans free-text recipe ingredients to extract a high-quality search term
 * for trigram catalog matching.
 */

const LEADING_QUANTITY_REGEX =
	/^(\d+([.,]\d+)?(\/\d+)?|\d+\s+\d+\/\d+|\u00BC|\u00BD|\u00BE|\u2153|\u2154)\s*/;

const UNIT_PATTERNS = [
	// French units
	"cuillères?\\s*(?:à|a)\\s*(?:soupe|café)",
	"c\\.?\\s*(?:à|a)\\.?\\s*(?:soupe|café|s|c)\\.?",
	"càs",
	"càc",
	"gousses?",
	"pincées?",
	"tranches?",
	"morceaux?",
	"sachets?",
	"briques?",
	"bouteilles?",
	"boîtes?",
	"pots?",
	"poignées?",
	"filets?",
	"feuilles?",
	"brins?",
	// Standard metric / imperial
	"kg",
	"kilos?",
	"g",
	"grammes?",
	"grams?",
	"mg",
	"l",
	"litres?",
	"liters?",
	"ml",
	"cl",
	"dl",
	"oz",
	"ounces?",
	"lbs?",
	"pounds?",
	"tbsp\\.?",
	"tablespoons?",
	"tsp\\.?",
	"teaspoons?",
	"cups?",
	"cans?",
	"bunches?",
	"cloves?",
	"slices?",
	"pieces?",
	"pinch(es)?",
];

const UNIT_REGEX = new RegExp(`^(${UNIT_PATTERNS.join("|")})\\.?\\s+`, "i");

const CONNECTING_WORDS_REGEX = /^(de\s+|d'|d’|du\s+|des\s+|of\s+)/i;

export function extractSearchTermFromIngredient(rawText: string): string {
	let term = rawText.trim();
	if (!term) return "";

	// Remove leading numbers / fractions: "400g spaghetti" -> "g spaghetti", "2 lemons" -> "lemons"
	term = term.replace(LEADING_QUANTITY_REGEX, "").trim();

	// Remove unit words: "g spaghetti" -> "spaghetti", "gousses d'ail" -> "d'ail"
	term = term.replace(UNIT_REGEX, "").trim();

	// Remove connecting prepositions: "d'ail" -> "ail", "de farine" -> "farine", "of salt" -> "salt"
	term = term.replace(CONNECTING_WORDS_REGEX, "").trim();

	// Strip surrounding quotes or parentheses
	term = term.replace(/^["'(]+|["')]+$/g, "").trim();

	// If everything was stripped or string is too short, return the raw stripped string
	if (term.length < 2) {
		const fallback = rawText.replace(LEADING_QUANTITY_REGEX, "").trim();
		return fallback.length >= 2 ? fallback : rawText.trim();
	}

	return term;
}
