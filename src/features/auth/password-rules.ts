/**
 * The rules a new password must meet, in one place: `signUpSchema` enforces
 * them on the server and `PasswordField` shows them as a live checklist, so
 * the two cannot drift. Letters and numbers are matched by Unicode class, not
 * `[A-Za-z0-9]`, so "é" or "ب" counts as a letter.
 */
export const PASSWORD_RULES = [
	{
		id: "length",
		labelKey: "auth.passwordRuleLength",
		test: (password: string) => password.length >= 8,
	},
	{
		id: "mix",
		labelKey: "auth.passwordRuleMix",
		test: (password: string) =>
			/\p{L}/u.test(password) && /\p{N}/u.test(password),
	},
] as const;

export function meetsPasswordRules(password: string): boolean {
	return PASSWORD_RULES.every((rule) => rule.test(password));
}
