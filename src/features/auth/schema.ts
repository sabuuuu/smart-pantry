import { z } from "zod";
import { LOCALES } from "~/shared/i18n";
import { meetsPasswordRules } from "./password-rules";

const email = z.email().trim().toLowerCase();

/** Supabase's minimum is 6; ours are in `password-rules.ts`. bcrypt ignores bytes past 72. */
const newPassword = z
	.string()
	.max(72)
	.refine(meetsPasswordRules, "Password does not meet the rules");

const personName = z.string().trim().min(1).max(50);

export const signUpSchema = z.object({
	firstName: personName,
	lastName: personName,
	email,
	password: newPassword,
});

export const signInSchema = z.object({
	email,
	// Not the sign-up rules: an account made before a rule changed must still
	// be able to log in.
	password: z.string().min(1).max(72),
});

export type SignUpInput = z.infer<typeof signUpSchema>;
export type SignInInput = z.infer<typeof signInSchema>;

export const updateLocaleSchema = z.object({
	locale: z.enum(LOCALES),
});
