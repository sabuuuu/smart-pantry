import { HelpCircle } from "lucide-react";
import { useTranslation } from "~/shared/i18n";
import { Card } from "~/shared/ui/card";

export function LandingFaq() {
	const { t } = useTranslation();

	const faqs = [
		{ q: "landing.faq1Q", a: "landing.faq1A" },
		{ q: "landing.faq2Q", a: "landing.faq2A" },
		{ q: "landing.faq3Q", a: "landing.faq3A" },
		{ q: "landing.faq4Q", a: "landing.faq4A" },
	] as const;

	return (
		<section className="py-10 md:py-14">
			<div className="flex items-center gap-2 mb-6">
				<HelpCircle className="size-5 text-brand" aria-hidden="true" />
				<h2 className="font-display text-xl font-semibold text-content-strong">
					{t("landing.faqTitle")}
				</h2>
			</div>

			<div className="grid gap-4 sm:grid-cols-2">
				{faqs.map(({ q, a }) => (
					<Card
						key={q}
						className="flex flex-col gap-2 p-5 border border-line bg-surface-raised"
					>
						<p className="font-semibold text-content-strong text-base">
							{t(q)}
						</p>
						<p className="text-sm text-content-muted leading-relaxed">{t(a)}</p>
					</Card>
				))}
			</div>
		</section>
	);
}
