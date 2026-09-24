import { useId } from "react";
import type { Locale } from "~/shared/i18n";
import { cn } from "~/shared/lib/utils";

/**
 * Inline SVG, not emoji: Windows renders flag emoji as the letters "FR", and
 * lucide has no flags. English is the Union Jack.
 *
 * `size-full!` beats `Button`'s `[&_svg]:size-4`, which would squash a 3:2
 * flag into a square. Both flags draw into the same 3:2 box so the toggle does not change width
 * when the locale does. Decorative — the button carries the label.
 */
export function LocaleFlag({
	locale,
	className,
}: {
	locale: Locale;
	className?: string;
}) {
	return (
		<span
			aria-hidden="true"
			className={cn(
				"inline-flex h-4 w-6 shrink-0 overflow-hidden squircle squircle-m1 ring-1 ring-line",
				className,
			)}
		>
			{locale === "fr" ? <FrenchFlag /> : <UnionJack />}
		</span>
	);
}

function FrenchFlag() {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 3 2"
			className="size-full!"
			preserveAspectRatio="none"
		>
			<rect width="1" height="2" className="fill-flag-fr-blue" />
			<rect x="1" width="1" height="2" className="fill-flag-white" />
			<rect x="2" width="1" height="2" className="fill-flag-fr-red" />
		</svg>
	);
}

function UnionJack() {
	// Clip ids are document-global and the navbar renders this more than once.
	const id = useId();
	const diagonals = `${id}-diagonals`;

	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 60 30"
			className="size-full!"
			preserveAspectRatio="xMidYMid slice"
		>
			<clipPath id={diagonals}>
				<path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
			</clipPath>
			<rect width="60" height="30" className="fill-flag-uk-blue" />
			<path
				d="M0,0 L60,30 M60,0 L0,30"
				strokeWidth="6"
				className="stroke-flag-white"
			/>
			<path
				d="M0,0 L60,30 M60,0 L0,30"
				strokeWidth="4"
				clipPath={`url(#${diagonals})`}
				className="stroke-flag-uk-red"
			/>
			<path
				d="M30,0 v30 M0,15 h60"
				strokeWidth="10"
				className="stroke-flag-white"
			/>
			<path
				d="M30,0 v30 M0,15 h60"
				strokeWidth="6"
				className="stroke-flag-uk-red"
			/>
		</svg>
	);
}
