import { getCookie } from "@tanstack/react-start/server";
import { isLocale, LOCALE_COOKIE, type Locale } from "~/shared/i18n";

/** The locale this browser chose with `LocaleToggle`, if it chose one. */
export function readLocaleCookie(): Locale | null {
	const value = getCookie(LOCALE_COOKIE);
	return value && isLocale(value) ? value : null;
}
