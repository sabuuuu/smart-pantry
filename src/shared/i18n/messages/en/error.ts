import type { MessageTree } from "../../types";

export const error = {
	unexpected: "Something went wrong.",
	forbidden: "You do not have access to this household.",
	notFound: "Not found.",
} satisfies MessageTree;

export type ErrorMessages = typeof error;
