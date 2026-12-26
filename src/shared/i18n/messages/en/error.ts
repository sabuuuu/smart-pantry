import type { MessageTree } from "../../types";

export const error = {
	unexpected: "Something went wrong.",
	unauthorized: "Please sign in to continue.",
	forbidden: "You do not have access to this household.",
	notFound: "Not found.",
	notFoundBody: "That link may be out of date, or the page may have moved.",
	inviteExpired: "This invitation has expired.",
	inviteUsed: "This invitation has already been used.",
	inviteWrongEmail: "This invitation was issued to a different email address.",
	householdNameTaken: "You already have a household with that name.",
	rateLimited: "Too many attempts. Wait a few minutes and try again.",
	invalidCredentials: "Wrong email or password.",
	emailTaken: "An account with this email already exists. Log in instead.",
	weakPassword:
		"Choose a stronger password — at least 8 characters, with a letter and a number.",
	emailNotConfirmed:
		"This account is waiting for an email confirmation. Ask whoever runs the app to turn off email verification in Neon Auth.",
	pantryLocationTaken:
		"This product already has a row in that storage location.",
} satisfies MessageTree;

export type ErrorMessages = typeof error;
