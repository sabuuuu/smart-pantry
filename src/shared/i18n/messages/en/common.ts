import type { MessageTree } from "../../types";

export const common = {
	add: "Add",
	cancel: "Cancel",
	save: "Save",
	delete: "Delete",
	search: "Search",
	retry: "Try again",
} satisfies MessageTree;

export type Common = typeof common;
