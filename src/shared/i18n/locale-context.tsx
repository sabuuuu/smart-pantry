import { createContext, type ReactNode, useContext, useMemo } from "react";
import { getCatalog, type Messages } from "./catalog";
import { translate } from "./translate";
import {
	DEFAULT_LOCALE,
	type Locale,
	type MessageKey,
	type TranslateParams,
} from "./types";

export type TranslateFn = (
	key: MessageKey<Messages>,
	params?: TranslateParams,
) => string;

type LocaleContextValue = { locale: Locale; t: TranslateFn };

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({
	locale = DEFAULT_LOCALE,
	children,
}: {
	locale?: Locale;
	children: ReactNode;
}) {
	const value = useMemo<LocaleContextValue>(() => {
		const catalog = getCatalog(locale);
		return {
			locale,
			t: (key, params) => translate(catalog, key, params, locale),
		};
	}, [locale]);

	return (
		<LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
	);
}

export function useTranslation(): LocaleContextValue {
	const value = useContext(LocaleContext);
	if (value === null) {
		throw new Error("useTranslation must be used inside a LocaleProvider");
	}
	return value;
}
