import { isLocale, type Locale } from "./types";

/**
 * A cookie, not `localStorage` like the theme: copy is rendered on the server,
 * so the server has to know the locale before the first byte. A theme can be
 * patched in by an inline script before paint; a whole page of text cannot.
 */
export const LOCALE_COOKIE = "smart-pantry-locale";

const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

/** Reads the locale out of a raw `Cookie` header or `document.cookie`. */
export function parseLocaleCookie(cookies: string | undefined): Locale | null {
	if (!cookies) return null;
	for (const pair of cookies.split(";")) {
		const [name, value] = pair.trim().split("=");
		if (name === LOCALE_COOKIE && value && isLocale(value)) return value;
	}
	return null;
}

export function writeLocaleCookie(locale: Locale): void {
	// biome-ignore lint/suspicious/noDocumentCookie: the server must read this on SSR; Cookie Store API is not in Safari
	document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=${ONE_YEAR_SECONDS}; samesite=lax`;
}
