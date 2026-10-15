/**
 * The household feature's client-safe public surface: server *functions* (whose
 * handlers the bundler strips) and types. The tenancy guard lives in
 * `./server.ts` — see the note there.
 */

export {
	notificationPreferencesKeys,
	useNotificationPreferences,
	useUpdateNotificationPreferences,
} from "./queries/use-notification-preferences";
export {
	type GetNotificationPreferencesInput,
	getNotificationPreferencesSchema,
	type UpdateNotificationPreferencesInput,
	updateNotificationPreferencesSchema,
} from "./schema";
export {
	acceptInviteFn,
	createHouseholdFn,
	createInviteFn,
	getSession,
	getSessionOrNull,
	type Session,
} from "./server/household-fns";
export {
	getNotificationPreferencesFn,
	updateNotificationPreferencesFn,
} from "./server/notification-preferences-fns";
export {
	type EffectiveNotificationPreferences,
	getLocalDate,
	isDigestDue,
	isQuietHours,
	shouldSendExpiryAlert,
} from "./services/notification-preferences-service";
export type { Ctx } from "./types";
export {
	NotificationPreferencesModal,
	type NotificationPreferencesModalProps,
} from "./ui/notification-preferences-modal";
