import { type MessageTree, plural } from "../../types";

export const household = {
	one: "Household",
	other: "Households",
	create: "Create a household",
	createSubtitle:
		"A household is the shared pantry. You can invite people later.",
	nameLabel: "Household name",
	namePlaceholder: "Home",
	createAction: "Create",
	join: "Join with an invite code",
	joinSubtitle: "Someone already set one up? Paste their code.",
	codeLabel: "Invite code",
	codePlaceholder: "ABCD234XYZ",
	joinAction: "Join",
	switcherLabel: "Switch household",
	members: plural({ one: "{count} member", other: "{count} members" }),
	invite: "Invite someone",
	inviteSubtitle:
		"Generate an invite code to share this pantry with flatmates or family.",
	inviteCreated: "Share this code. It expires in 7 days.",
	inviteEmailLabel: "Restrict to email (optional)",
	roleOwner: "Owner",
	roleAdmin: "Admin",
	roleMember: "Member",
	emptyTitle: "No household yet",
	emptyBody: "Create one to start tracking what's in the house.",
	seedCooking: "Cooking",
	seedBaking: "Baking",
	seedCleaning: "Cleaning",
	seedHygiene: "Hygiene",
	notifications: "Notifications",
	notificationsTitle: "Notification settings",
	notificationsSubtitle:
		"Configure daily morning digest and quiet hours for this household.",
	digestSection: "Morning digest",
	digestEnabledLabel: "Send daily morning digest",
	digestEnabledDesc:
		"Receive tonight's ready recipes and urgent expiring items every morning.",
	digestTimeLabel: "Preferred time",
	timezoneLabel: "Timezone",
	expiryAlertsSection: "Expiry reminders",
	expiryAlertsLabel: "Expiring items alerts",
	expiryAlertsDesc:
		"Get notified when pantry items reach their expiration date.",
	quietHoursSection: "Quiet hours",
	quietHoursLabel: "Enable quiet hours",
	quietHoursDesc:
		"Pause expiry alerts at night. The morning digest still arrives at the time you chose.",
	quietHoursStartLabel: "From",
	quietHoursEndLabel: "Until",
	savePreferences: "Save preferences",
	preferencesSaved: "Notification preferences saved",
	membersTitle: "Members",
	memberFallback: "Household member",
	you: "you",
	roleSelectLabel: "Member role",
	removeMember: "Remove member",
	memberRoleUpdated: "Member role updated",
	memberRemoved: "Member removed",
} satisfies MessageTree;

export type Household = typeof household;
