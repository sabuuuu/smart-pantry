import type { ManufacturerSeed } from "./types.ts";

/**
 * Drinks sold across Algeria. Sealed bottles keep for months in a cupboard;
 * once open they belong in the fridge and last days, which is why the opened
 * shelf life is so much shorter than the pantry one.
 */
export const BEVERAGE_MANUFACTURERS: ManufacturerSeed[] = [
	{
		brand: "Ifri",
		products: [
			{
				name: "Eau minérale 1,5 L (Ifri)",
				kind: "drink",
				category: "water",
				defaultLocation: "pantry",
				defaultUnit: "bouteille",
				shelfLifePantry: 540,
				isStaple: true,
				aliases: [
					{ alias: "Ifri eau", lang: "fr" },
					{ alias: "Ma Ifri", lang: "dz" },
					{ alias: "eau Ifri", lang: "fr" },
				],
			},
			{
				name: "Ifri Fruits pomme 1 L",
				kind: "drink",
				category: "juice",
				defaultLocation: "pantry",
				shelfLifePantry: 270,
				shelfLifeOpened: 4,
				aliases: [
					{ alias: "Ifri pomme", lang: "fr" },
					{ alias: "jus Ifri", lang: "fr" },
				],
			},
			{
				name: "Ifri limonade 1 L",
				kind: "drink",
				category: "soda",
				defaultLocation: "pantry",
				shelfLifePantry: 270,
				shelfLifeOpened: 3,
				aliases: [{ alias: "gazouz Ifri", lang: "dz" }],
			},
		],
	},
	{
		brand: "Lalla Khedidja",
		products: [
			{
				name: "Eau minérale 1,5 L (Lalla Khedidja)",
				kind: "drink",
				category: "water",
				defaultLocation: "pantry",
				defaultUnit: "bouteille",
				shelfLifePantry: 540,
				isStaple: true,
				aliases: [
					{ alias: "LLK", lang: "fr" },
					{ alias: "Lala Khedidja", lang: "fr" },
					{ alias: "ma Lalla Khedidja", lang: "dz" },
				],
			},
		],
	},
	{
		brand: "Guedila",
		products: [
			{
				name: "Eau minérale 1,5 L (Guedila)",
				kind: "drink",
				category: "water",
				defaultLocation: "pantry",
				defaultUnit: "bouteille",
				shelfLifePantry: 540,
				aliases: [{ alias: "eau Guedila", lang: "fr" }],
			},
		],
	},
	{
		brand: "Rouiba",
		products: [
			{
				name: "Jus d'orange 1 L (Rouiba)",
				kind: "drink",
				category: "juice",
				defaultLocation: "pantry",
				shelfLifePantry: 300,
				shelfLifeOpened: 4,
				aliases: [
					{ alias: "Rouiba orange", lang: "fr" },
					{ alias: "asir Rouiba", lang: "dz" },
				],
			},
			{
				name: "Nectar d'abricot 1 L (Rouiba)",
				kind: "drink",
				category: "juice",
				defaultLocation: "pantry",
				shelfLifePantry: 300,
				shelfLifeOpened: 4,
				aliases: [{ alias: "Rouiba abricot", lang: "fr" }],
			},
		],
	},
	{
		brand: "Ramy",
		products: [
			{
				name: "Jus cocktail 1 L (Ramy)",
				kind: "drink",
				category: "juice",
				defaultLocation: "pantry",
				shelfLifePantry: 300,
				shelfLifeOpened: 4,
				aliases: [{ alias: "Ramy cocktail", lang: "fr" }],
			},
		],
	},
	{
		brand: "Cojek",
		products: [
			{
				name: "Jus d'orange 1 L (Cojek)",
				kind: "drink",
				category: "juice",
				defaultLocation: "pantry",
				shelfLifePantry: 300,
				shelfLifeOpened: 4,
				aliases: [{ alias: "Cojek El Kseur", lang: "fr" }],
			},
		],
	},
];
