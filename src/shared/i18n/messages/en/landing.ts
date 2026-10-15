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
	navHow: "How it works",
	navWhy: "Why it works",
	navPreview: "Tonight",
	navFaq: "FAQ",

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
	previewRecipe3: "Mushroom risotto",
	previewRecipe3Meta: "Comfort · 35 min",
	previewRecipe3Note: "Ready to cook · 5 ingredients",
	previewAdd: "Add missing to list",
	previewAddedSuccess: "Added to shopping list! ✓",
	previewCookAction: "Cook tonight",

	floatingExpiry: "Parmesan · 2 days left",
	floatingInStock: "Pasta · In stock",
	floatingShopNotice: "Eggs · Needed for dinner",

	statsSpeed: "< 2 seconds",
	statsSpeedLabel: "to log items on the way out",
	statsGrams: "0 grams counted",
	statsGramsLabel: "status first (have, low, out)",
	statsShared: "100% shared",
	statsSharedLabel: "instant sync for the whole flat",

	simTitle: "Try the 10-second dinner check",
	simSubtitle:
		"Tap what's in your pantry right now to see your instant dinner verdict.",
	simPasta: "Pasta",
	simEggs: "Eggs",
	simTomatoes: "Tomatoes",
	simCheese: "Cheese",
	simStatusHave: "Have",
	simStatusLow: "Low",
	simStatusOut: "Out",
	simVerdictReady:
		"Dinner sorted: Carbonara or Pasta al Pomodoro ready to cook!",
	simVerdictMissingOne:
		"Missing 1 item (Eggs) — 2 min stop at the shop on the way home.",
	simVerdictShopNeeded:
		"Time for a quick restock! Missing items sent to your list in 1 tap.",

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

	faqTitle: "Made for real kitchens, not food spreadsheets",
	faq1Q: "Do I have to weigh my ingredients?",
	faq1A:
		"Never. Nobody weighs 140g of pasta on a Tuesday evening. You tap 'In stock' or 'Low' and get on with dinner.",
	faq2Q: "What if someone in the house finishes the milk?",
	faq2A:
		"They tap 'Out' in one second. Whoever is nearest to the grocery store sees it immediately.",
	faq3Q: "What about basic spices, oil and salt?",
	faq3A:
		"Pantry staples are assumed present by default. You will never see a recipe marked unmakeable because of black pepper.",
	faq4Q: "Does it work in subway stations or supermarket basements?",
	faq4A:
		"Yes. Smart Pantry caches everything on your phone so you can check your pantry with zero cellular signal.",

	footerNote: "Sign in with your email and password, or with Google.",
} satisfies MessageTree;

export type Landing = typeof landing;
