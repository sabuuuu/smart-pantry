import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, Leaf, Users } from "lucide-react";
import Footer16 from "@/components/ui/footer-16";
import { LandingFaq } from "~/features/landing/ui/landing-faq";
import { LandingStats } from "~/features/landing/ui/landing-stats";
import { PantrySimulator } from "~/features/landing/ui/pantry-simulator";
import { TonightPreview } from "~/features/landing/ui/tonight-preview";
import { useTranslation } from "~/shared/i18n";
import { Badge } from "~/shared/ui/badge";
import { Button } from "~/shared/ui/button";
import { Card } from "~/shared/ui/card";
import { Navbar } from "~/shared/ui/navbar";

export function LandingPage() {
	const { t } = useTranslation();

	const steps = [
		["landing.step1Title", "landing.step1Body"],
		["landing.step2Title", "landing.step2Body"],
		["landing.step3Title", "landing.step3Body"],
		["landing.step4Title", "landing.step4Body"],
	] as const;

	const reasons = [
		[Check, "landing.why1Title", "landing.why1Body"],
		[Leaf, "landing.why2Title", "landing.why2Body"],
		[Users, "landing.why3Title", "landing.why3Body"],
	] as const;

	return (
		<div className="min-h-dvh bg-surface text-content">
			<Navbar showAuthButtons />

			<main className="mx-auto w-full max-w-5xl px-5 pb-[max(3rem,env(safe-area-inset-bottom))]">
				<section className="flex flex-col gap-8 py-8 md:grid md:grid-cols-[1.05fr_1fr] md:items-center md:gap-12 md:py-16">
					<div className="flex flex-col items-start gap-5">
						<Badge tone="brand">{t("landing.eyebrow")}</Badge>
						<h1 className="text-display font-bold text-balance text-content-strong md:text-4xl">
							{t("landing.headline")}{" "}
							<span className="text-content-muted">
								{t("landing.headlineAccent")}
							</span>
						</h1>
						<p className="max-w-prose text-base text-pretty text-content-muted">
							{t("landing.subhead")}
						</p>
						<div className="flex w-full flex-col gap-3 pt-1 sm:w-auto sm:flex-row">
							<Button size="2xl" className="w-full sm:w-auto" asChild>
								<Link to="/login">
									{t("landing.ctaPrimary")}
									<ArrowRight aria-hidden="true" />
								</Link>
							</Button>
							<Button
								variant="outline"
								size="2xl"
								className="w-full sm:w-auto"
								asChild
							>
								<a href="#how">{t("landing.ctaSecondary")}</a>
							</Button>
						</div>
						<p className="text-sm text-content-subtle">
							{t("landing.footerNote")}
						</p>
					</div>

					<TonightPreview />
				</section>

				{/* --- stats highlight ribbon ------------------------------------ */}
				<LandingStats />

				{/* --- interactive live simulator -------------------------------- */}
				<PantrySimulator />

				{/* --- the core loop --------------------------------------------- */}
				<section id="how" className="scroll-mt-6 py-10 md:py-14">
					<h2 className="font-display text-xl font-semibold text-content-strong">
						{t("landing.loopTitle")}
					</h2>
					<ol className="mt-5 grid gap-3 sm:grid-cols-2">
						{steps.map(([title, body], index) => (
							<li key={title}>
								<Card className="flex h-full gap-3">
									<span className="flex size-8 shrink-0 items-center justify-center rounded-pill bg-brand-muted font-display text-sm font-bold text-brand">
										{index + 1}
									</span>
									<div className="flex flex-col gap-1">
										<p className="font-semibold text-content-strong">
											{t(title)}
										</p>
										<p className="text-sm text-content-muted">{t(body)}</p>
									</div>
								</Card>
							</li>
						))}
					</ol>
				</section>

				{/* --- the scope decisions that make it work --------------------- */}
				<section id="why" className="scroll-mt-6 py-10 md:py-14">
					<h2 className="font-display text-xl font-semibold text-content-strong">
						{t("landing.whyTitle")}
					</h2>
					<div className="mt-5 grid gap-3 md:grid-cols-3">
						{reasons.map(([Icon, title, body]) => (
							<Card key={title} className="flex flex-col gap-2">
								<Icon className="size-5 text-brand" aria-hidden="true" />
								<p className="font-semibold text-content-strong">{t(title)}</p>
								<p className="text-sm text-content-muted">{t(body)}</p>
							</Card>
						))}
					</div>
				</section>

				{/* --- real kitchen FAQ ------------------------------------------ */}
				<LandingFaq />

				{/* --- closing CTA ------------------------------------------------ */}
				<section className="py-8">
					<Card className="flex flex-col items-center gap-5 p-8 sm:p-12 text-center shadow-card bg-surface-raised border border-line">
						<h2 className="max-w-md font-display text-xl sm:text-2xl font-bold text-balance text-content-strong">
							{t("landing.headline")} {t("landing.headlineAccent")}
						</h2>
						<Button size="2xl" asChild>
							<Link to="/login">
								{t("landing.ctaPrimary")}
								<ArrowRight aria-hidden="true" />
							</Link>
						</Button>
					</Card>
				</section>
			</main>

			<Footer16 />
		</div>
	);
}
