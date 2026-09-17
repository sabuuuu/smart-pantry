import type { MessageTree } from "../../types";

export const landing = {
	eyebrow: "Household pantry",
	/** The product's one question — DESIGN.md's core philosophy, said plainly. */
	headline: "Can I cook this tonight,",
	headlineAccent: "or do I stop at the shop?",
	subhead:
		"Smart Pantry keeps what's in your kitchen honest, so the answer takes one glance on the way home.",
	ctaPrimary: "Get started",
	ctaSecondary: "How it works",

	loopTitle: "Four taps, start to shop",
	step1Title: "Open it at 16:00",
	step1Body:
		"Your go-to recipes, each already badged. Renders from cache, offline.",
	step2Title: "Tap what you fancy",
	step2Body:
		"It lists exactly what's missing. No scrolling a full ingredient list.",
	step3Title: "Send it to the list",
	step3Body:
		"One tap puts the missing items on your shopping list, ready for the shop.",
	step4Title: "Mark it used",
	step4Body: "One tap each on the way out of the kitchen. Under two seconds.",

	previewTitle: "Tonight",
	previewReady: "Ready",
	previewMissing: "Missing 2",
	previewRecipe1: "Pasta with tuna",
	previewRecipe1Meta: "Quick dinner · 15 min",
	previewRecipe1Note: "All 4 ingredients in the pantry",
	previewRecipe2: "Chicken tagine",
	previewRecipe2Meta: "Weekend · 50 min",
	previewRecipe2Note: "Missing: preserved lemon, coriander",
	previewAdd: "Add missing to list",

	whyTitle: "Built against the thing that kills pantry apps",
	why1Title: "Status, not grams",
	why1Body:
		"In stock, low, out. Nobody logs “180 g of rice left”, and pretending otherwise is why these apps get abandoned.",
	why2Title: "Staples are assumed",
	why2Body:
		"Salt, oil, pepper count as present unless you say otherwise. Without that, every recipe reads unmakeable.",
	why3Title: "Shared by default",
	why3Body:
		"A pantry belongs to a household, not a person. Whoever gets home first can see it.",

	footerNote: "No passwords. Sign in with a link or with Google.",
} satisfies MessageTree;

export type Landing = typeof landing;
