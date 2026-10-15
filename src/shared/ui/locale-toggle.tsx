import { useRouter } from "@tanstack/react-router";
import { type Locale, useTranslation, writeLocaleCookie } from "~/shared/i18n";
import { Button } from "./button";
import { LocaleFlag } from "./locale-flag";

const NEXT_LOCALE = { en: "fr", fr: "en" } as const satisfies Record<
	Locale,
	Locale
>;

const SWITCH_LABEL_KEYS = {
	en: "common.switchToEnglish",
	fr: "common.switchToFrench",
} as const;

/**
 * Two locales, so a toggle rather than a menu. It shows the flag of the
 * language you are in, and its label names the one you would switch to.
 *
 * `onChange` lets a signed-in page also save the choice to the profile. This
 * component lives in `shared/ui` and cannot call a feature's server function
 * itself (D21).
 */
export function LocaleToggle({
	className,
	onChange,
}: {
	className?: string;
	onChange?: (locale: Locale) => void;
}) {
	const { locale, t } = useTranslation();
	const router = useRouter();
	const next = NEXT_LOCALE[locale];

	return (
		<Button
			variant="ghost"
			size="icon-lg"
			className={className}
			aria-label={t(SWITCH_LABEL_KEYS[next])}
			onClick={() => {
				writeLocaleCookie(next);
				// Re-runs the root beforeLoad, which re-reads the cookie.
				router.invalidate();
				onChange?.(next);
			}}
		>
			<LocaleFlag locale={locale} />
		</Button>
	);
}
