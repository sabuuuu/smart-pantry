import type { MessageTree } from "../../types";

export const common = {
	add: "Add",
	cancel: "Cancel",
	close: "Close",
	save: "Save",
	delete: "Delete",
	search: "Search",
	menu: "Open menu",
	retry: "Try again",
	offline: "You're offline. Showing the last saved view.",
	loading: "Loading…",
	goHome: "Back to start",
	themeDark: "Switch to dark",
	themeLight: "Switch to light",
	switchToEnglish: "Switch to English",
	switchToFrench: "Passer en français",
} satisfies MessageTree;

export type Common = typeof common;
