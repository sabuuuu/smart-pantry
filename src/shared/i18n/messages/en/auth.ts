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
} satisfies MessageTree;

export type Auth = typeof auth;
