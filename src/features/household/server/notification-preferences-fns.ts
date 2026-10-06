import { createServerFn } from "@tanstack/react-start";
import { appErrorMiddleware } from "~/shared/lib/app-error-middleware";
import { ForbiddenError } from "~/shared/lib/errors";
import {
	getNotificationPreferencesSchema,
	updateNotificationPreferencesSchema,
} from "../schema";
import {
	getNotificationPreferences,
	updateNotificationPreferences,
} from "../services/notification-preferences-service";
import { isAdmin } from "../types";
import { requireHousehold } from "./require-household";

export const getNotificationPreferencesFn = createServerFn({ method: "GET" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => getNotificationPreferencesSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		return getNotificationPreferences(ctx);
	});

export const updateNotificationPreferencesFn = createServerFn({
	method: "POST",
})
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => updateNotificationPreferencesSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		if (!isAdmin(ctx)) {
			throw new ForbiddenError(
				"Only household owners or admins may update notification preferences",
			);
		}
		return updateNotificationPreferences(ctx, data);
	});
