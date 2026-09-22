import type { ManufacturerSeed } from "./types.ts";

/** Dairy, spreads, conserves and sweets from the Algerian shelf. */
export const GROCERY_MANUFACTURERS: ManufacturerSeed[] = [
	{
		brand: "Danone Djurdjura",
		products: [
			{
				name: "Yaourt nature (Danone Djurdjura)",
				kind: "food",
				category: "dairy",
				defaultLocation: "fridge",
				defaultUnit: "pot",
				shelfLifeFridge: 21,
				aliases: [
					{ alias: "Danone nature", lang: "fr" },
					{ alias: "yaourt Djurdjura", lang: "fr" },
					{ alias: "danoun", lang: "dz" },
				],
			},
			{
				name: "Yaourt aux fruits (Danone Djurdjura)",
				kind: "food",
				category: "dairy",
				defaultLocation: "fridge",
				defaultUnit: "pot",
				shelfLifeFridge: 21,
				aliases: [{ alias: "Danone fruits", lang: "fr" }],
			},
		],
	},
	{
		brand: "Soummam",
		products: [
			{
				name: "Raib (Soummam)",
				kind: "food",
				category: "dairy",
				defaultLocation: "fridge",
				shelfLifeFridge: 18,
				aliases: [
					{ alias: "rayeb Soummam", lang: "dz" },
					{ alias: "rayeb", lang: "dz" },
				],
			},
			{
				name: "Crème dessert (Soummam)",
				kind: "food",
				category: "dairy",
				defaultLocation: "fridge",
				shelfLifeFridge: 25,
				aliases: [{ alias: "flan Soummam", lang: "fr" }],
			},
		],
	},
	{
		brand: "Bel",
		products: [
			{
				name: "La Vache qui rit 24 portions",
				kind: "food",
				category: "dairy",
				defaultLocation: "fridge",
				shelfLifeFridge: 150,
				shelfLifeOpened: 21,
				aliases: [
					{ alias: "vache qui rit", lang: "fr" },
					{ alias: "la bagra dahka", lang: "dz" },
					{ alias: "fromage vache qui rit", lang: "fr" },
				],
			},
		],
	},
	{
		brand: "Cebon",
		products: [
			{
				name: "Pâte à tartiner El Mordjene",
				kind: "food",
				category: "spreads",
				defaultLocation: "pantry",
				shelfLifePantry: 365,
				shelfLifeOpened: 60,
				aliases: [
					{ alias: "El Mordjene", lang: "fr" },
					{ alias: "mordjene", lang: "dz" },
					{ alias: "pate a tartiner noisette", lang: "fr" },
				],
			},
		],
	},
	{
		brand: "Amor Benamor",
		products: [
			{
				name: "Confiture d'abricot (Amor Benamor)",
				kind: "food",
				category: "spreads",
				defaultLocation: "pantry",
				shelfLifePantry: 540,
				shelfLifeOpened: 30,
				aliases: [
					{ alias: "confiture AB", lang: "fr" },
					{ alias: "mrabba", lang: "dz" },
				],
			},
			{
				name: "Pois chiches en conserve (Amor Benamor)",
				kind: "food",
				category: "canned",
				defaultLocation: "pantry",
				shelfLifePantry: 730,
				shelfLifeOpened: 3,
				aliases: [
					{ alias: "hommous conserve", lang: "dz" },
					{ alias: "pois chiches boite", lang: "fr" },
				],
			},
			{
				name: "Thon à l'huile (Amor Benamor)",
				kind: "food",
				category: "canned",
				defaultLocation: "pantry",
				shelfLifePantry: 1095,
				shelfLifeOpened: 2,
				aliases: [
					{ alias: "thon boite", lang: "fr" },
					{ alias: "tonna", lang: "dz" },
				],
			},
		],
	},
	{
		brand: "Cevital",
		products: [
			{
				name: "Sucre en morceaux (Cevital)",
				kind: "food",
				category: "baking",
				defaultLocation: "pantry",
				shelfLifePantry: 730,
				isStaple: true,
				aliases: [{ alias: "sokkar mkassar", lang: "dz" }],
			},
			{
				name: "Huile d'olive (Cevital)",
				kind: "food",
				category: "oils",
				defaultLocation: "pantry",
				shelfLifePantry: 540,
				shelfLifeOpened: 120,
				isStaple: true,
				aliases: [{ alias: "zit zitoun Cevital", lang: "dz" }],
			},
		],
	},
	{
		brand: "Palmary",
		products: [
			{
				name: "Chocolat au lait (Palmary)",
				kind: "food",
				category: "snacks",
				defaultLocation: "pantry",
				shelfLifePantry: 300,
				aliases: [{ alias: "chocolat Palmary", lang: "fr" }],
			},
		],
	},
	{
		brand: "Bimo",
		products: [
			{
				name: "Madeleines (Bimo)",
				kind: "food",
				category: "snacks",
				defaultLocation: "pantry",
				shelfLifePantry: 120,
				aliases: [{ alias: "madeleine Bimo", lang: "fr" }],
			},
		],
	},
];
