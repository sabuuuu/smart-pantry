import {
	DEFAULT_LOCALE,
	isPluralMessage,
	type Locale,
	type MessageLeaf,
	type MessageTree,
	type TranslateParams,
} from "./types";

const PLACEHOLDER = /\{(\w+)\}/g;

function resolveLeaf(tree: MessageTree, key: string): MessageLeaf | undefined {
	let node: MessageLeaf | MessageTree | undefined = tree;
	for (const segment of key.split(".")) {
		if (typeof node !== "object" || node === null || isPluralMessage(node)) {
			return undefined;
		}
		node = (node as MessageTree)[segment];
	}
	return typeof node === "string" || isPluralMessage(node) ? node : undefined;
}

function interpolate(template: string, params?: TranslateParams): string {
	if (!params) return template;
	return template.replace(PLACEHOLDER, (match, name: string) => {
		const value = params[name];
		return value === undefined ? match : String(value);
	});
}

function selectPluralForm(
	leaf: Extract<MessageLeaf, { __plural: unknown }>,
	locale: Locale,
	params?: TranslateParams,
): string {
	const count = params?.count;
	if (typeof count !== "number") return leaf.__plural.other;
	const category = new Intl.PluralRules(locale).select(count);
	return leaf.__plural[category] ?? leaf.__plural.other;
}

/**
 * Resolves a dotted key against a catalog. Returns the key itself when a message
 * is missing so a typo degrades to visible-but-harmless rather than a crash.
 */
export function translate(
	tree: MessageTree,
	key: string,
	params?: TranslateParams,
	locale: Locale = DEFAULT_LOCALE,
): string {
	const leaf = resolveLeaf(tree, key);
	if (leaf === undefined) {
		console.warn(`[i18n] missing message for key "${key}" in "${locale}"`);
		return key;
	}
	const template = isPluralMessage(leaf)
		? selectPluralForm(leaf, locale, params)
		: leaf;
	return interpolate(template, params);
}
