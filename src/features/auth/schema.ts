import { z } from "zod";
import { LOCALES } from "~/shared/i18n";

export const signInSchema = z.object({
	email: z.email().trim().toLowerCase(),
});

export const updateLocaleSchema = z.object({
	locale: z.enum(LOCALES),
});
