/**
 * A message that varies by count. Wrapped by `plural()` so the key-path type can
 * tell a plural leaf apart from a nested group of messages.
 */
export type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & {
	other: string;
};

export type PluralMessage = { readonly __plural: PluralForms };

export function plural(forms: PluralForms): PluralMessage {
	return { __plural: forms };
}

export function isPluralMessage(value: unknown): value is PluralMessage {
	return typeof value === "object" && value !== null && "__plural" in value;
}

export type MessageLeaf = string | PluralMessage;

export type MessageTree = {
	readonly [key: string]: MessageLeaf | MessageTree;
};

/** Every dotted path to a leaf: `"pantry.status.inStock"`, never `"pantry"`. */
export type MessageKey<T> = {
	[K in keyof T & string]: T[K] extends MessageLeaf
		? K
		: `${K}.${MessageKey<T[K]>}`;
}[keyof T & string];

export type TranslateParams = Record<string, string | number>;

export const LOCALES = ["en", "fr"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

export function isLocale(value: string): value is Locale {
	return (LOCALES as readonly string[]).includes(value);
}
