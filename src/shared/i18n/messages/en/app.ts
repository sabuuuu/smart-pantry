import type { MessageTree } from "../../types";

export const app = {
	name: "Smart Pantry",
	tagline: "Household inventory & recipe readiness.",
	offlineBanner: "You're offline. Viewing cached pantry and recipes.",
	offlineNotice: "Changes will sync when reconnected.",
} satisfies MessageTree;

export type App = typeof app;
