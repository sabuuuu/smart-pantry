import { type MessageTree, plural } from "../../types";

export const recipe = {
	ready: "Ready to cook",
	missing: plural({
		one: "Missing {count} item",
		other: "Missing {count} items",
	}),
	unmapped: plural({
		one: "{count} ingredient needs mapping",
		other: "{count} ingredients need mapping",
	}),
} satisfies MessageTree;

export type Recipe = typeof recipe;
