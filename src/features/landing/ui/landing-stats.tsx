import { Scale, Users, Zap } from "lucide-react";
import { useTranslation } from "~/shared/i18n";
import { Card } from "~/shared/ui/card";

export function LandingStats() {
	const { t } = useTranslation();

	const stats = [
		{
			icon: Zap,
			value: t("landing.statsSpeed"),
			label: t("landing.statsSpeedLabel"),
		},
		{
			icon: Scale,
			value: t("landing.statsGrams"),
			label: t("landing.statsGramsLabel"),
		},
		{
			icon: Users,
			value: t("landing.statsShared"),
			label: t("landing.statsSharedLabel"),
		},
	];

	return (
		<div className="grid gap-3 sm:grid-cols-3 py-6">
			{stats.map(({ icon: Icon, value, label }) => (
				<Card
					key={value}
					className="flex flex-col items-center p-5 text-center gap-1.5 border border-line bg-surface-raised/80 hover:bg-surface-raised transition-colors"
				>
					<div className="flex size-10 items-center justify-center squircle squircle-m18 bg-brand-muted text-brand mb-1">
						<Icon className="size-5" aria-hidden="true" />
					</div>
					<p className="font-display text-lg font-bold text-content-strong">
						{value}
					</p>
					<p className="text-xs text-content-muted leading-relaxed">{label}</p>
				</Card>
			))}
		</div>
	);
}
