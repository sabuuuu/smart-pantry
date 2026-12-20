import {
	type AnyPgColumn,
	boolean,
	index,
	pgTable,
	primaryKey,
	text,
	timestamp,
	uuid,
} from "drizzle-orm/pg-core";
import { memberRole } from "./enums.ts";

/**
 * Mirrors `neon_auth.user`. No foreign key: the auth schema is managed by Neon
 * Auth and must not appear in our migrations. `ensureProfile()` keeps this in
 * step on the first authenticated request — see D3 (no database triggers).
 */
export const profiles = pgTable("profiles", {
	id: uuid().primaryKey(),
	displayName: text(),
	locale: text().notNull().default("en"),
	defaultHouseholdId: uuid().references((): AnyPgColumn => households.id, {
		onDelete: "set null",
	}),
	/** Where this member's digest goes. Per member, not per household (D23). */
	telegramChatId: text(),
	/** One-time code behind the "Connect Telegram" deep link; cleared on use. */
	telegramLinkCode: text().unique(),
	telegramLinkCodeExpiresAt: timestamp({ withTimezone: true }),
	createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
	updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

export const households = pgTable("households", {
	id: uuid().primaryKey().defaultRandom(),
	name: text().notNull(),
	createdBy: uuid()
		.notNull()
		.references(() => profiles.id, { onDelete: "restrict" }),
	createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
	updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

export const householdMembers = pgTable(
	"household_members",
	{
		householdId: uuid()
			.notNull()
			.references(() => households.id, { onDelete: "cascade" }),
		userId: uuid()
			.notNull()
			.references(() => profiles.id, { onDelete: "cascade" }),
		role: memberRole().notNull().default("member"),
		joinedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
	},
	(t) => [
		primaryKey({ columns: [t.householdId, t.userId] }),
		// "my households" — the first query of every request.
		index("household_members_user_idx").on(t.userId),
	],
);

export const householdInvites = pgTable(
	"household_invites",
	{
		id: uuid().primaryKey().defaultRandom(),
		householdId: uuid()
			.notNull()
			.references(() => households.id, { onDelete: "cascade" }),
		code: text().notNull().unique(),
		email: text(),
		role: memberRole().notNull().default("member"),
		expiresAt: timestamp({ withTimezone: true }).notNull(),
		createdBy: uuid()
			.notNull()
			.references(() => profiles.id, { onDelete: "cascade" }),
		acceptedBy: uuid().references(() => profiles.id, { onDelete: "set null" }),
		acceptedAt: timestamp({ withTimezone: true }),
		createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
	},
	(t) => [index("household_invites_household_idx").on(t.householdId)],
);

export const householdNotificationPreferences = pgTable(
	"household_notification_preferences",
	{
		householdId: uuid()
			.primaryKey()
			.references(() => households.id, { onDelete: "cascade" }),
		digestEnabled: boolean().notNull().default(true),
		digestTime: text().notNull().default("08:00"),
		timezone: text().notNull().default("UTC"),
		expiryAlertsEnabled: boolean().notNull().default(true),
		quietHoursEnabled: boolean().notNull().default(true),
		quietHoursStart: text().notNull().default("22:00"),
		quietHoursEnd: text().notNull().default("07:00"),
		/**
		 * The household-local date (YYYY-MM-DD) the digest last went out. The
		 * scheduled job (daily at 08:00 UTC per D24, safe to run more often)
		 * sends on the first run at or after `digestTime`; this is what stops
		 * later runs the same day — or a retried one — sending it again.
		 */
		lastDigestSentOn: text(),
		updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
	},
);

export type Profile = typeof profiles.$inferSelect;
export type Household = typeof households.$inferSelect;
export type HouseholdMember = typeof householdMembers.$inferSelect;
export type HouseholdInvite = typeof householdInvites.$inferSelect;
export type HouseholdNotificationPreferences =
	typeof householdNotificationPreferences.$inferSelect;
export type InsertHouseholdNotificationPreferences =
	typeof householdNotificationPreferences.$inferInsert;
export type MemberRole = (typeof memberRole.enumValues)[number];
