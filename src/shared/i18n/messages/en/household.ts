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
	/** Seeded on creation. User-visible and renameable, so they follow the locale. */
	seedCooking: "Cooking",
	seedBaking: "Baking",
	seedCleaning: "Cleaning",
	seedHygiene: "Hygiene",
} satisfies MessageTree;

export type Household = typeof household;
