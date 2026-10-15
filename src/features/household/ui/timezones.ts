const COMMON_TIMEZONES = [
	"UTC",
	"Africa/Algiers",
	"Europe/Paris",
	"Europe/London",
	"Europe/Berlin",
	"Europe/Madrid",
	"America/New_York",
	"America/Chicago",
	"America/Denver",
	"America/Los_Angeles",
	"America/Montreal",
	"Asia/Tokyo",
	"Australia/Sydney",
];

/**
 * The timezone the dialog starts on. A household that never saved preferences
 * gets the browser's zone, not the server default of UTC: the digest time is
 * read in this zone, so a household that saved UTC by accident would get its
 * "9:00" digest at 9:00 UTC, an hour late in Algiers.
 */
export function initialTimezone(prefs: {
	timezone: string;
	updatedAt?: Date;
}): string {
	if (prefs.updatedAt) return prefs.timezone;
	return Intl.DateTimeFormat().resolvedOptions().timeZone || prefs.timezone;
}

/** The common list, plus the current zone if it is not already on it. */
export function timezoneOptions(current: string): string[] {
	return COMMON_TIMEZONES.includes(current)
		? COMMON_TIMEZONES
		: [current, ...COMMON_TIMEZONES];
}
