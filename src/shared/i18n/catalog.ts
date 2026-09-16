import { en, type Messages } from "./messages/en";
import { fr } from "./messages/fr";
import type { Locale } from "./types";

/** Every locale in `LOCALES` must be registered here, typed as `Messages`. */
const catalogs: Record<Locale, Messages> = { en, fr };

export function getCatalog(locale: Locale): Messages {
	return catalogs[locale];
}

export type { Messages };
