import { Link } from "@tanstack/react-router";
import { CookingPot } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { useTranslation } from "~/shared/i18n";
import { cn } from "~/shared/lib/utils";
import { Button, buttonVariants } from "~/shared/ui/button";
import { LocaleToggle } from "~/shared/ui/locale-toggle";
import { MenuToggleIcon } from "~/shared/ui/menu-toggle-icon";
import { ThemeToggle } from "~/shared/ui/theme-toggle";
import { useScroll } from "~/shared/ui/use-scroll";

export type NavLink = {
	label: string;
	href: string;
};

export type NavbarProps = {
	brand?: ReactNode;
	links?: NavLink[];
	children?: ReactNode;
	rightContent?: ReactNode;
	showAuthButtons?: boolean;
	signUpHref?: string;
	className?: string;
	maxWidth?: string;
};

export function Navbar({
	brand,
	links,
	children,
	rightContent,
	showAuthButtons = false,
	signUpHref = "/login",
	className,
	maxWidth,
}: NavbarProps) {
	const { t } = useTranslation();
	const [open, setOpen] = useState(false);
	const scrolled = useScroll(10);

	useEffect(() => {
		if (open) {
			document.body.style.overflow = "hidden";
		} else {
			document.body.style.overflow = "";
		}

		return () => {
			document.body.style.overflow = "";
		};
	}, [open]);

	const hasNavItems = Boolean(links?.length || showAuthButtons || rightContent);
	const isCustomWidth = Boolean(maxWidth);

	return (
		<div
			className={cn(
				"sticky top-2 z-40 mx-auto w-full px-3 pt-[max(0.25rem,env(safe-area-inset-top))] sm:px-4",
				maxWidth ?? "max-w-5xl",
			)}
		>
			<header
				className={cn(
					"mx-auto w-full border border-navbar-border bg-navbar-bg/95 text-navbar-fg shadow-soft backdrop-blur-md squircle squircle-m3 transition-all duration-200 ease-out",
					isCustomWidth
						? ""
						: scrolled
							? "max-w-4xl border-navbar-border/80 bg-navbar-bg/98 shadow-card"
							: "max-w-5xl",
					className,
				)}
			>
				<nav className="flex h-13 w-full items-center justify-between px-3.5 sm:h-14 sm:px-5">
					{children ? (
						children
					) : (
						<>
							<div className="flex items-center gap-2">
								{brand ?? (
									<Link
										to="/"
										className="flex items-center gap-2.5 text-navbar-fg transition-opacity hover:opacity-85"
									>
										<div className="flex size-8 items-center justify-center squircle squircle-m18 bg-navbar-fg text-navbar-bg shadow-soft">
											<CookingPot className="size-4.5" aria-hidden="true" />
										</div>
										<span className="font-display text-base font-bold tracking-tight text-navbar-fg">
											{t("app.name")}
										</span>
									</Link>
								)}
							</div>

							{/* Desktop links & actions */}
							<div className="hidden items-center gap-2 md:flex">
								{links?.map((link) => (
									<a
										key={link.label}
										className={cn(
											buttonVariants({ variant: "ghost", size: "sm" }),
											"text-navbar-muted hover:text-navbar-fg hover:bg-navbar-fg/10",
										)}
										href={link.href}
									>
										{link.label}
									</a>
								))}

								{rightContent}
								<LocaleToggle className="h-9 w-9 text-navbar-muted hover:text-navbar-fg hover:bg-navbar-fg/10" />
								<ThemeToggle className="h-9 w-9 text-navbar-muted hover:text-navbar-fg hover:bg-navbar-fg/10" />

								{showAuthButtons ? (
									<Button
										size="sm"
										className="bg-navbar-fg text-navbar-bg hover:bg-navbar-fg/90 border-transparent font-medium"
										asChild
									>
										<Link to={signUpHref}>{t("landing.ctaPrimary")}</Link>
									</Button>
								) : null}
							</div>

							{/* Mobile controls */}
							{hasNavItems ? (
								<div className="flex items-center gap-1 md:hidden">
									<LocaleToggle className="h-9 w-9 text-navbar-muted hover:text-navbar-fg hover:bg-navbar-fg/10" />
									<ThemeToggle className="h-9 w-9 text-navbar-muted hover:text-navbar-fg hover:bg-navbar-fg/10" />
									<Button
										size="icon"
										variant="ghost"
										className="h-9 w-9 text-navbar-muted hover:text-navbar-fg hover:bg-navbar-fg/10"
										onClick={() => setOpen(!open)}
										aria-expanded={open}
										aria-label={open ? t("common.close") : t("common.menu")}
									>
										<MenuToggleIcon
											open={open}
											className="size-4.5"
											duration={300}
										/>
									</Button>
								</div>
							) : (
								<div className="flex items-center gap-1 md:hidden">
									<LocaleToggle className="h-9 w-9 text-navbar-muted hover:text-navbar-fg hover:bg-navbar-fg/10" />
									<ThemeToggle className="h-9 w-9 text-navbar-muted hover:text-navbar-fg hover:bg-navbar-fg/10" />
								</div>
							)}
						</>
					)}
				</nav>

				{/* Mobile dropdown menu within the squircle frame */}
				{hasNavItems && open ? (
					<div className="flex flex-col gap-4 border-t border-navbar-border/80 px-4 pt-3 pb-4 text-navbar-fg md:hidden">
						<div className="flex flex-col gap-1">
							{links?.map((link) => (
								<a
									key={link.label}
									className={cn(
										buttonVariants({
											variant: "ghost",
											size: "lg",
											className:
												"justify-start text-base font-semibold text-navbar-muted hover:text-navbar-fg hover:bg-navbar-fg/10",
										}),
									)}
									href={link.href}
									onClick={() => setOpen(false)}
								>
									{link.label}
								</a>
							))}
							{rightContent}
						</div>

						{showAuthButtons ? (
							<div className="flex flex-col gap-2 pt-2">
								<Button
									size="lg"
									className="w-full bg-navbar-fg text-navbar-bg hover:bg-navbar-fg/90 border-transparent font-medium"
									asChild
								>
									<Link to={signUpHref} onClick={() => setOpen(false)}>
										{t("landing.ctaPrimary")}
									</Link>
								</Button>
							</div>
						) : null}
					</div>
				) : null}
			</header>
		</div>
	);
}

export const Header = Navbar;
