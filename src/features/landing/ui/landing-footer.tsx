import { Link } from "@tanstack/react-router";
import { CookingPot } from "lucide-react";
import { useTranslation } from "~/shared/i18n";
import { cn } from "~/shared/lib/utils";

export type FooterNavLink = {
	label: string;
	href: string;
};

export type FooterSocial = {
	label: string;
	href: string;
	path: string;
};

export interface Footer16Props {
	className?: string;
	links?: FooterNavLink[];
	socials?: FooterSocial[];
}

const DEFAULT_SOCIALS: FooterSocial[] = [
	{
		label: "X",
		href: "https://x.com",
		path: "M17.5 3h3.2l-7 8 8.2 10h-6.4l-5-6.5L4.7 21H1.5l7.5-8.5L1.1 3h6.5l4.5 6 5.4-6Zm-1.1 16h1.8L7.6 4.9H5.7L16.4 19Z",
	},
	{
		label: "BlueSky",
		href: "https://bsky.app",
		path: "M12 7c-1.6-2-4-4.4-7-4.4C3 2.6 2 4.2 2 6c0 2 1 6 7 6-6 0-7 4-7 6 0 1.8 1 3.4 3 3.4 3 0 5.4-2.4 7-4.4 1.6 2 4 4.4 7 4.4 2 0 3-1.6 3-3.4 0-2-1-6-7-6 6 0 7-4 7-6 0-1.8-1-3.4-3-3.4-3 0-5.4 2.4-7 4.4Z",
	},
	{
		label: "LinkedIn",
		href: "https://linkedin.com",
		path: "M4.98 3.5C4.98 4.88 3.87 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5ZM.22 8h4.56v15H.22V8Zm7.66 0h4.37v2.05h.06c.61-1.16 2.1-2.38 4.33-2.38 4.62 0 5.47 3.04 5.47 7v8.33h-4.56v-7.39c0-1.76-.03-4.03-2.46-4.03-2.46 0-2.84 1.92-2.84 3.9V23H7.88V8Z",
	},
];

export default function Footer16({
	className,
	links,
	socials = DEFAULT_SOCIALS,
}: Footer16Props) {
	const { t } = useTranslation();
	const year = new Date().getFullYear();

	const navLinks: FooterNavLink[] = links ?? [
		{ label: t("landing.navHow"), href: "#how" },
		{ label: t("landing.navPreview"), href: "#preview" },
		{ label: t("landing.navWhy"), href: "#why" },
		{ label: t("landing.navFaq"), href: "#faq" },
	];

	return (
		<footer
			className={cn(
				"border-t border-border/40 bg-surface text-foreground transition-colors",
				className,
			)}
		>
			<div className="mx-auto max-w-5xl px-5 py-12 sm:py-16">
				<div className="flex flex-col items-center gap-7">
					<Link
						to="/"
						className="inline-flex items-center gap-2.5 font-bold tracking-tight text-content-strong transition-opacity hover:opacity-85"
						aria-label={t("app.name")}
					>
						<div className="flex size-8 items-center justify-center squircle squircle-m18 bg-brand text-brand-content shadow-soft">
							<CookingPot className="size-4.5" aria-hidden="true" />
						</div>
						<span className="font-display text-base">{t("app.name")}</span>
					</Link>

					<nav className="flex flex-wrap justify-center gap-x-6 gap-y-2">
						{navLinks.map((link) => (
							<a
								key={link.label}
								href={link.href}
								className="text-sm text-muted-foreground transition-colors hover:text-foreground"
							>
								{link.label}
							</a>
						))}
					</nav>

					<div className="flex items-center gap-2">
						{socials.map((s) => (
							<a
								key={s.label}
								href={s.href}
								aria-label={s.label}
								target="_blank"
								rel="noreferrer noopener"
								className="grid size-9 place-items-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
							>
								<svg
									viewBox="0 0 24 24"
									className="size-4 fill-current"
									aria-hidden="true"
								>
									<path d={s.path} />
								</svg>
								<span className="sr-only">{s.label}</span>
							</a>
						))}
					</div>

					<div className="h-px w-full max-w-md bg-border/60" />

					<p className="text-center text-xs text-muted-foreground">
						&copy; {year} {t("app.name")}. {t("auth.footerTagline")}
					</p>
				</div>
			</div>
		</footer>
	);
}
