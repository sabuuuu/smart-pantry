import type { MessageTree } from "../../types";

/** Verdict labels. Always paired with an icon — never colour alone. */
export const status = {
	have: "In stock",
	low: "Running low",
	out: "Out of stock",
	expired: "Expired",
	unknown: "Needs mapping",
	haveShort: "Have",
	lowShort: "Low",
	outShort: "Out",
} satisfies MessageTree;

export type Status = typeof status;
