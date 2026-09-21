import type { MessageTree } from "../../types";

export const auth = {
	signInTitle: "Sign in",
	signInSubtitle: "No password. We'll email you a link.",
	emailLabel: "Email address",
	emailPlaceholder: "you@example.com",
	sendMagicLink: "Email me a link",
	sending: "Sending…",
	magicLinkSent: "Check your inbox — the link is valid for one hour.",
	continueWithGoogle: "Continue with Google",
	or: "or",
	signOut: "Sign out",
	invalidEmail: "Enter a valid email address.",

	welcomeEyebrow: "Welcome to Smart Pantry",
	welcomeHeadline: "Your kitchen, always one glance away.",
	welcomeBody:
		"Know what you have, what's running low, and what to cook tonight — before you even get home.",
	stat1Value: "< 2s",
	stat1Label: "to log an item",
	stat2Value: "0 grams",
	stat2Label: "just status",
	stat3Value: "Shared",
	stat3Label: "whole household",
	footerTagline: "Smart Pantry · One glance, sorted.",
	linkProblemTitle: "That link didn't work",
	linkExpired:
		"Magic links are single-use and expire after an hour. Request a new one below.",
	linkGeneric: "Something went wrong signing you in. Request a new link below.",
} satisfies MessageTree;

export type Auth = typeof auth;
