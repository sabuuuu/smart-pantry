import type { MessageTree } from "../../types";

export const auth = {
	signInTitle: "Welcome",
	signInSubtitle: "Log in, or create an account in a few seconds.",
	tabLogIn: "Log in",
	tabSignUp: "Create account",
	firstNameLabel: "First name",
	lastNameLabel: "Last name",
	firstNamePlaceholder: "e.g. Amina",
	lastNamePlaceholder: "e.g. Benali",
	emailLabel: "Email address",
	emailPlaceholder: "you@example.com",
	passwordLabel: "Password",
	passwordPlaceholder: "Your password",
	newPasswordPlaceholder: "Choose a password",
	passwordHint: "At least 8 characters.",
	logIn: "Log in",
	createAccount: "Create account",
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
	linkProblemTitle: "Google sign-in didn't finish",
	linkGeneric: "Try again, or log in with your email and password below.",
} satisfies MessageTree;

export type Auth = typeof auth;
