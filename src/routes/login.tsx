import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { ArrowLeft, CookingPot, Scale, Timer, Users } from "lucide-react";
import { SignInForm } from "~/features/auth/ui/sign-in-form";
import { useTranslation } from "~/shared/i18n";
import { Button } from "~/shared/ui/button";
import { Card } from "~/shared/ui/card";
import { ThemeToggle } from "~/shared/ui/theme-toggle";

export const Route = createFileRoute("/login")({
	loader: ({ context }) => {
		if (!context.session) return;

		const target = context.session.households[0];
		if (target) {
			throw redirect({
				to: "/h/$householdId",
				params: { householdId: target.id },
			});
		}

		throw redirect({ to: "/onboarding" });
	},
	component: LoginPage,
});

function LoginPage() {
	const { t } = useTranslation();

	return (
		<div className="flex min-h-dvh flex-col bg-surface text-content">
			<header className="mx-auto flex w-full max-w-5xl items-center gap-2 px-5 pt-[max(1rem,env(safe-area-inset-top))]">
				<Button variant="ghost" size="icon-lg" asChild>
					<Link to="/" aria-label={t("common.goHome")}>
						<ArrowLeft aria-hidden="true" />
					</Link>
				</Button>
				<ThemeToggle className="ml-auto" />
			</header>

			<main className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center px-2 pb-[max(2rem,env(safe-area-inset-bottom))]">
				<div className="flex w-full flex-col items-center justify-center gap-10 lg:flex-row">
					{/* Left: Brand story & stats — desktop only */}
					<div className="hidden w-full max-w-100 flex-col gap-8 lg:flex">
						<div className="flex flex-col gap-3">
							<p className="text-[11px] font-bold uppercase tracking-[0.2em] text-content-subtle">
								{t("auth.welcomeEyebrow")}
							</p>
							<h2 className="font-display text-4xl font-bold leading-[1.15] text-content-strong">
								{t("auth.welcomeHeadline")}
							</h2>
							<p className="pr-4 text-sm leading-relaxed text-content-muted">
								{t("auth.welcomeBody")}
							</p>
						</div>

						{/* Stats grid */}
						<div className="grid grid-cols-3 gap-2">
							{[
								{
									icon: Timer,
									value: t("auth.stat1Value"),
									label: t("auth.stat1Label"),
								},
								{
									icon: Scale,
									value: t("auth.stat2Value"),
									label: t("auth.stat2Label"),
								},
								{
									icon: Users,
									value: t("auth.stat3Value"),
									label: t("auth.stat3Label"),
								},
							].map((s) => (
								<div
									key={s.label}
									className="flex flex-col items-center gap-1.5 border border-line bg-surface-raised/60 p-4 text-center shadow-soft squircle squircle-m3 backdrop-blur-md"
								>
									<s.icon className="size-4 text-brand" />
									<p className="text-sm font-semibold leading-none text-content-strong">
										{s.value}
									</p>
									<p className="text-[10px] font-bold uppercase text-content-subtle">
										{s.label}
									</p>
								</div>
							))}
						</div>

						{/* Pantry quick-look pills */}
						<div className="flex flex-col gap-2.5">
							<p className="text-[10px] font-bold uppercase tracking-[0.2em] text-content-subtle">
								{t("landing.previewTitle")}
							</p>
							<div className="flex gap-2">
								{["🍝", "🧀", "🥚", "🍋", "🧈"].map((emoji, i) => (
									<div
										key={emoji}
										className={`flex size-10 items-center justify-center border text-base squircle squircle-m18 transition-all ${i < 3 ? "border-line bg-surface-raised shadow-soft" : "border-transparent bg-brand-muted/30 opacity-40 grayscale"}`}
									>
										{emoji}
									</div>
								))}
							</div>
						</div>
					</div>

					{/* Right: Sign-in card */}
					<div className="w-full max-w-5xl">
						<Card className="flex flex-col gap-7 border border-line bg-surface-raised/90 shadow-card backdrop-blur-xl squircle squircle-m3 px-8 py-28">
							{/* Mobile brand mark */}
							<div className="flex flex-col items-center gap-3 text-center lg:hidden">
								<Link to="/" className="inline-flex items-center gap-2 group">
									<div className="flex size-10 items-center justify-center squircle squircle-m18 bg-brand text-brand-content">
										<CookingPot className="size-5" />
									</div>
									<span className="font-display text-2xl font-bold text-brand">
										Smart Pantry
									</span>
								</Link>
							</div>

							<div className="flex flex-col gap-1.5 text-center lg:text-left">
								<h1 className="font-display text-3xl font-bold text-content-strong">
									{t("auth.signInTitle")}
								</h1>
								<p className="text-sm text-content-muted">
									{t("auth.signInSubtitle")}
								</p>
							</div>

							<SignInForm />
						</Card>
					</div>
				</div>
			</main>

			{/* Footer tagline — desktop only */}
			<div className="hidden pb-6 text-center lg:block">
				<p className="text-[10px] font-bold uppercase tracking-[0.3em] text-content-subtle/60">
					{t("auth.footerTagline")}
				</p>
			</div>
		</div>
	);
}
