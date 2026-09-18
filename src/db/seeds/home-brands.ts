import type { ManufacturerSeed } from "./types.ts";

export const HOME_MANUFACTURERS: ManufacturerSeed[] = [
	{
		brand: "Henkel Isis",
		products: [
			{
				name: "Liquide vaisselle citron (Pril Isis)",
				kind: "cleaning",
				category: "surfactant",
				defaultLocation: "counter",
				shelfLifePantry: 730,
				isStaple: true,
				aliases: [
					{ alias: "Pril Isis", lang: "fr" },
					{ alias: "Isis vaisselle", lang: "fr" },
					{ alias: "Saboun l'aouani Isis", lang: "dz" },
				],
			},
			{
				name: "Lessive poudre machine (Isis)",
				kind: "cleaning",
				category: "laundry",
				defaultLocation: "pantry",
				shelfLifePantry: 730,
				isStaple: true,
				aliases: [
					{ alias: "Isis machine", lang: "fr" },
					{ alias: "Lessive Isis", lang: "fr" },
					{ alias: "Saboun machine Isis", lang: "dz" },
				],
			},
			{
				name: "Gel détartrant WC (Bref)",
				kind: "cleaning",
				category: "bathroom",
				defaultLocation: "pantry",
				shelfLifePantry: 730,
				isStaple: false,
				aliases: [
					{ alias: "Bref WC", lang: "fr" },
					{ alias: "Bref désinfectant", lang: "fr" },
				],
			},
		],
	},
	{
		brand: "Amir Clean",
		products: [
			{
				name: "Eau de Javel 12° (Amir)",
				kind: "cleaning",
				category: "bleach",
				defaultLocation: "pantry",
				shelfLifePantry: 365,
				isStaple: true,
				aliases: [
					{ alias: "Javel Amir", lang: "fr" },
					{ alias: "Eau de Javel Amir", lang: "fr" },
					{ alias: "Javel", lang: "fr" },
				],
			},
			{
				name: "Nettoyant sol Sanibon Lavande (Amir)",
				kind: "cleaning",
				category: "surface",
				defaultLocation: "pantry",
				shelfLifePantry: 730,
				isStaple: true,
				aliases: [
					{ alias: "Sanibon Amir", lang: "fr" },
					{ alias: "Sanibon lavande", lang: "fr" },
					{ alias: "Sanibon", lang: "fr" },
				],
			},
		],
	},
	{
		brand: "El Kef",
		products: [
			{
				name: "Savon de Marseille traditionnel (El Kef)",
				kind: "cleaning",
				category: "soap",
				defaultLocation: "pantry",
				shelfLifePantry: 1000,
				isStaple: true,
				aliases: [
					{ alias: "Saboun El Kef", lang: "dz" },
					{ alias: "Savon El Kef", lang: "fr" },
					{ alias: "Pain de savon El Kef", lang: "fr" },
				],
			},
		],
	},
	{
		brand: "Tartino",
		products: [
			{
				name: "Fromage fondu 16 portions (Tartino)",
				kind: "food",
				category: "dairy",
				defaultLocation: "fridge",
				shelfLifeFridge: 120,
				shelfLifeOpened: 7,
				isStaple: true,
				aliases: [
					{ alias: "Tartino", lang: "fr" },
					{ alias: "Fromage Tartino", lang: "fr" },
					{ alias: "Fromage portions Tartino", lang: "fr" },
				],
			},
		],
	},
];
