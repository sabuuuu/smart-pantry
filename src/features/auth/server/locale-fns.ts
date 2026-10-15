import { createServerFn } from "@tanstack/react-start";
import { appErrorMiddleware } from "~/shared/lib/app-error-middleware";
import { updateProfileLocale } from "../db/profile-queries";
import { updateLocaleSchema } from "../schema";
import { requireUser } from "./require-user";

/**
 * The cookie decides what this device renders (D21); the profile is what the
 * digest job reads, since it has no cookie. Kept in step from `LocaleToggle`.
 */
export const updateProfileLocaleFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => updateLocaleSchema.parse(data))
	.handler(async ({ data }) => {
		const user = await requireUser();
		await updateProfileLocale(user.id, data.locale);
	});
