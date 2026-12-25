/**
 * The household feature's client-safe public surface: server *functions* (whose
 * handlers the bundler strips) and types. The tenancy guard lives in
 * `./server.ts` — see the note there.
 */

export {
	memberKeys,
	useHouseholdMembers,
	useRemoveMember,
	useUpdateMemberRole,
} from "./queries/use-members";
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
	getMembersFn,
	removeMemberFn,
	updateMemberRoleFn,
} from "./server/member-fns";
export {
	getNotificationPreferencesFn,
	updateNotificationPreferencesFn,
} from "./server/notification-preferences-fns";
// Type only: the service imports the database, and a value export here pulled
// the postgres driver into the browser bundle, where it crashes on load.
export type { HouseholdMemberSummary } from "./services/member-service";
export type { EffectiveNotificationPreferences } from "./services/notification-preferences-service";
export type { Ctx } from "./types";
export {
	HOUSEHOLD_VIEWS,
	HouseholdBottomNav,
	HouseholdDesktopTabs,
	HouseholdMobileActions,
	type HouseholdNavProps,
	type HouseholdView,
	isHouseholdView,
} from "./ui/household-nav";
export { HouseholdSwitcher } from "./ui/household-switcher";
export { InvitePanel } from "./ui/invite-panel";
export {
	NotificationPreferencesModal,
	type NotificationPreferencesModalProps,
} from "./ui/notification-preferences-modal";
export {
	CreateHouseholdPanel,
	JoinHouseholdPanel,
} from "./ui/onboarding-panels";
