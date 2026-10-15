import type { SeedProduct } from "./types.ts";

/**
 * Generic cleaning and kitchen supplies. The branded ones (Isis, Amir…) live in
 * `home-brands.ts`; these are what you write on a list without a brand. Names
 * differ from the branded entries ("Eau de Javel" vs "Eau de Javel 12° (Amir)")
 * because the catalog is unique on the normalised name.
 */
export const HOUSEHOLD_STAPLES: SeedProduct[] = [
	// --- dishes & laundry ---
	{
		name: "Liquide vaisselle",
		kind: "cleaning",
		category: "surfactant",
		defaultLocation: "counter",
		shelfLifePantry: 730,
		isStaple: true,
		aliases: [
			{ alias: "Produit vaisselle", lang: "fr" },
			{ alias: "Dish soap", lang: "en" },
			{ alias: "Washing-up liquid", lang: "en" },
			{ alias: "Saboun lmwa3en", lang: "dz" },
		],
	},
	{
		name: "Pastilles lave-vaisselle",
		kind: "cleaning",
		category: "surfactant",
		defaultLocation: "pantry",
		shelfLifePantry: 730,
		aliases: [
			{ alias: "Tablettes lave-vaisselle", lang: "fr" },
			{ alias: "Dishwasher tablets", lang: "en" },
		],
	},
	{
		name: "Éponges",
		kind: "household",
		category: "tools",
		defaultLocation: "counter",
		shelfLifePantry: 2000,
		isStaple: true,
		aliases: [
			{ alias: "Éponge", lang: "fr" },
			{ alias: "Grattoir", lang: "fr" },
			{ alias: "Sponges", lang: "en" },
		],
	},
	{
		name: "Lessive liquide",
		kind: "cleaning",
		category: "laundry",
		defaultLocation: "pantry",
		shelfLifePantry: 730,
		shelfLifeOpened: 365,
		isStaple: true,
		aliases: [
			{ alias: "Lessive", lang: "fr" },
			{ alias: "Laundry detergent", lang: "en" },
			{ alias: "Saboun machine", lang: "dz" },
			{ alias: "Ariel", lang: "fr" },
			{ alias: "Persil", lang: "fr" },
		],
	},
	{
		name: "Adoucissant",
		kind: "cleaning",
		category: "laundry",
		defaultLocation: "pantry",
		shelfLifePantry: 730,
		shelfLifeOpened: 365,
		aliases: [
			{ alias: "Assouplissant", lang: "fr" },
			{ alias: "Fabric softener", lang: "en" },
			{ alias: "Soupline", lang: "fr" },
		],
	},
	{
		name: "Détachant",
		kind: "cleaning",
		category: "laundry",
		defaultLocation: "pantry",
		shelfLifePantry: 730,
		aliases: [
			{ alias: "Stain remover", lang: "en" },
			{ alias: "Vanish", lang: "fr" },
		],
	},

	// --- surfaces ---
	{
		name: "Eau de Javel",
		kind: "cleaning",
		category: "bleach",
		defaultLocation: "pantry",
		shelfLifePantry: 365,
		isStaple: true,
		aliases: [
			{ alias: "Bleach", lang: "en" },
			{ alias: "Javel", lang: "dz" },
		],
	},
	{
		name: "Nettoyant multi-surfaces",
		kind: "cleaning",
		category: "surface",
		defaultLocation: "pantry",
		shelfLifePantry: 730,
		aliases: [
			{ alias: "Nettoyant ménager", lang: "fr" },
			{ alias: "All-purpose cleaner", lang: "en" },
			{ alias: "Mr Propre", lang: "fr" },
		],
	},
	{
		name: "Nettoyant vitres",
		kind: "cleaning",
		category: "surface",
		defaultLocation: "pantry",
		shelfLifePantry: 730,
		aliases: [
			{ alias: "Lave-vitres", lang: "fr" },
			{ alias: "Glass cleaner", lang: "en" },
		],
	},
	{
		name: "Anticalcaire",
		kind: "cleaning",
		category: "bathroom",
		defaultLocation: "pantry",
		shelfLifePantry: 730,
		aliases: [
			{ alias: "Détartrant", lang: "fr" },
			{ alias: "Limescale remover", lang: "en" },
		],
	},
	{
		name: "Désodorisant",
		kind: "household",
		category: "air",
		defaultLocation: "counter",
		shelfLifePantry: 1095,
		aliases: [
			{ alias: "Désodorisant maison", lang: "fr" },
			{ alias: "Air freshener", lang: "en" },
		],
	},
	{
		name: "Insecticide",
		kind: "household",
		category: "pest",
		defaultLocation: "pantry",
		shelfLifePantry: 1095,
		aliases: [
			{ alias: "Bombe insecticide", lang: "fr" },
			{ alias: "Anti-moustique", lang: "fr" },
			{ alias: "Bug spray", lang: "en" },
			{ alias: "Raid", lang: "fr" },
		],
	},
	{
		name: "Gants ménagers",
		kind: "household",
		category: "tools",
		defaultLocation: "counter",
		shelfLifePantry: 2000,
		aliases: [
			{ alias: "Gants vaisselle", lang: "fr" },
			{ alias: "Rubber gloves", lang: "en" },
		],
	},
	{
		name: "Serpillière",
		kind: "household",
		category: "tools",
		defaultLocation: "pantry",
		shelfLifePantry: 2000,
		aliases: [
			{ alias: "Serpillère", lang: "fr" },
			{ alias: "Mop cloth", lang: "en" },
		],
	},

	// --- kitchen paper & wrap ---
	{
		name: "Essuie-tout",
		kind: "household",
		category: "paper",
		defaultLocation: "counter",
		shelfLifePantry: 2000,
		isStaple: true,
		aliases: [
			{ alias: "Papier absorbant", lang: "fr" },
			{ alias: "Sopalin", lang: "fr" },
			{ alias: "Paper towels", lang: "en" },
			{ alias: "Kitchen roll", lang: "en" },
		],
	},
	{
		name: "Film alimentaire",
		kind: "household",
		category: "wrap",
		defaultLocation: "pantry",
		shelfLifePantry: 2000,
		aliases: [
			{ alias: "Film étirable", lang: "fr" },
			{ alias: "Cling film", lang: "en" },
			{ alias: "Plastic wrap", lang: "en" },
		],
	},
	{
		name: "Papier aluminium",
		kind: "household",
		category: "wrap",
		defaultLocation: "pantry",
		shelfLifePantry: 2000,
		aliases: [
			{ alias: "Papier alu", lang: "fr" },
			{ alias: "Aluminium foil", lang: "en" },
			{ alias: "Foil", lang: "en" },
		],
	},
	{
		name: "Papier cuisson",
		kind: "household",
		category: "wrap",
		defaultLocation: "pantry",
		shelfLifePantry: 2000,
		aliases: [
			{ alias: "Papier sulfurisé", lang: "fr" },
			{ alias: "Baking paper", lang: "en" },
		],
	},
	{
		name: "Sacs de congélation",
		kind: "household",
		category: "wrap",
		defaultLocation: "pantry",
		shelfLifePantry: 2000,
		aliases: [
			{ alias: "Sachets congélation", lang: "fr" },
			{ alias: "Freezer bags", lang: "en" },
			{ alias: "Zip bags", lang: "en" },
		],
	},

	// --- odds and ends ---
	{
		name: "Piles",
		kind: "household",
		category: "tools",
		defaultLocation: "pantry",
		shelfLifePantry: 2000,
		aliases: [
			{ alias: "Piles AA", lang: "fr" },
			{ alias: "Batteries", lang: "en" },
		],
	},
	{
		name: "Allumettes",
		kind: "household",
		category: "tools",
		defaultLocation: "pantry",
		shelfLifePantry: 2000,
		aliases: [
			{ alias: "Briquet", lang: "fr" },
			{ alias: "Matches", lang: "en" },
		],
	},
];
