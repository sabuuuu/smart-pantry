import type { MessageTree } from "../../types";

export const app = {
	name: "Smart Pantry",
	tagline: "Household inventory & recipe readiness.",
} satisfies MessageTree;

export type App = typeof app;
