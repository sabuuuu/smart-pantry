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
	rateLimited:
		"Too many sign-in emails requested. Wait a few minutes and try again.",
	emailSendFailed: "We couldn't send the email. Try again shortly.",
} satisfies MessageTree;

export type ErrorMessages = typeof error;
