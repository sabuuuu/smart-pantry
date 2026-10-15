import type { Executor } from "~/db/client";
import type { HouseholdNotificationPreferences } from "~/db/schema";
import {
	findNotificationPreferences,
	upsertNotificationPreferences,
} from "../db/notification-preferences-queries";
import type { UpdateNotificationPreferencesInput } from "../schema";
import type { Ctx } from "../types";

export const DEFAULT_NOTIFICATION_PREFERENCES = {
	digestEnabled: true,
	digestTime: "08:00",
	timezone: "UTC",
	expiryAlertsEnabled: true,
	quietHoursEnabled: true,
	quietHoursStart: "22:00",
	quietHoursEnd: "07:00",
	deliveryChannel: "none" as const,
	email: null,
	lastDigestSentOn: null,
};

export type EffectiveNotificationPreferences = Omit<
	HouseholdNotificationPreferences,
	"updatedAt"
> & {
	updatedAt?: Date;
};

/**
 * Returns current local time in minutes from midnight for the specified timezone.
 * Falls back to UTC if timezone string is invalid.
 */
export function getLocalMinutesFromMidnight(
	now: Date,
	timezone: string = "UTC",
): number {
	try {
		const formatter = new Intl.DateTimeFormat("en-US", {
			timeZone: timezone,
			hour: "numeric",
			minute: "numeric",
			hour12: false,
		});
		const parts = formatter.formatToParts(now);
		const hourPart = parts.find((p) => p.type === "hour")?.value ?? "0";
		const minutePart = parts.find((p) => p.type === "minute")?.value ?? "0";
		const hour = parseInt(hourPart, 10) % 24;
		const minute = parseInt(minutePart, 10);
		return hour * 60 + minute;
	} catch {
		return now.getUTCHours() * 60 + now.getUTCMinutes();
	}
}

/**
 * Parses "HH:mm" to minutes from midnight (0 - 1439).
 */
export function parseTimeToMinutes(timeStr: string): number {
	const [h = "0", m = "0"] = timeStr.split(":");
	return (parseInt(h, 10) || 0) * 60 + (parseInt(m, 10) || 0);
}

/**
 * Checks whether the current time falls within the configured quiet hours.
 * Supports overnight quiet hours (e.g., 22:00 -> 07:00) and same-day quiet hours.
 */
export function isQuietHours(
	prefs: {
		quietHoursEnabled: boolean;
		quietHoursStart: string;
		quietHoursEnd: string;
		timezone?: string;
	},
	now: Date = new Date(),
): boolean {
	if (!prefs.quietHoursEnabled) return false;

	const startMinutes = parseTimeToMinutes(prefs.quietHoursStart);
	const endMinutes = parseTimeToMinutes(prefs.quietHoursEnd);

	if (startMinutes === endMinutes) return false;

	const currentMinutes = getLocalMinutesFromMidnight(now, prefs.timezone);

	if (startMinutes < endMinutes) {
		return currentMinutes >= startMinutes && currentMinutes < endMinutes;
	}

	return currentMinutes >= startMinutes || currentMinutes < endMinutes;
}

/** The calendar date (YYYY-MM-DD) in `timezone` — "today" for the household. */
export function getLocalDate(now: Date, timezone: string = "UTC"): string {
	try {
		// en-CA formats as YYYY-MM-DD.
		return new Intl.DateTimeFormat("en-CA", { timeZone: timezone }).format(now);
	} catch {
		return now.toISOString().slice(0, 10);
	}
}

/**
 * Whether this run of the hourly digest job should send the digest: once a
 * day, on the first run at or after `digestTime` in the household's zone.
 *
 * "At or after", not "in the same hour": a run the scheduler skips or delays
 * still sends late rather than not at all. Quiet hours are not consulted —
 * the household chose this time, so it is not one it wants to be quiet in.
 */
export function isDigestDue(
	prefs: {
		digestEnabled: boolean;
		digestTime: string;
		timezone: string;
		lastDigestSentOn: string | null;
	},
	now: Date = new Date(),
): boolean {
	if (!prefs.digestEnabled) return false;
	if (prefs.lastDigestSentOn === getLocalDate(now, prefs.timezone))
		return false;
	return (
		getLocalMinutesFromMidnight(now, prefs.timezone) >=
		parseTimeToMinutes(prefs.digestTime)
	);
}

/**
 * Determines whether expiry alerts should be sent based on preference and quiet hours.
 */
export function shouldSendExpiryAlert(
	prefs: {
		expiryAlertsEnabled: boolean;
		quietHoursEnabled: boolean;
		quietHoursStart: string;
		quietHoursEnd: string;
		timezone?: string;
	},
	now: Date = new Date(),
): boolean {
	return prefs.expiryAlertsEnabled && !isQuietHours(prefs, now);
}

/**
 * Retrieves the effective notification preferences for a household,
 * falling back to defaults if not yet customized.
 */
export async function getNotificationPreferences(
	ctx: Ctx,
	exec?: Executor,
): Promise<EffectiveNotificationPreferences> {
	const row = await findNotificationPreferences(ctx, exec);
	if (!row) {
		return {
			householdId: ctx.householdId,
			...DEFAULT_NOTIFICATION_PREFERENCES,
		};
	}
	return row;
}

/**
 * Updates notification preferences for a household.
 */
export async function updateNotificationPreferences(
	ctx: Ctx,
	input: UpdateNotificationPreferencesInput,
	exec?: Executor,
): Promise<EffectiveNotificationPreferences> {
	const { householdId: _omitted, ...values } = input;
	const updated = await upsertNotificationPreferences(ctx, values, exec);
	if (!updated) {
		throw new Error("Failed to update notification preferences");
	}
	return updated;
}

/**
 * Marks today's digest as sent, so the hourly job's later runs skip it. Goes
 * through the upsert: a household that never saved preferences still needs a
 * row to remember this in.
 */
export function recordDigestSent(ctx: Ctx, localDate: string, exec?: Executor) {
	return upsertNotificationPreferences(
		ctx,
		{ lastDigestSentOn: localDate },
		exec,
	);
}
