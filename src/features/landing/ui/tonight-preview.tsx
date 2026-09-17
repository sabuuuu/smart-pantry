import { Clock, Plus } from "lucide-react";
import { useTranslation } from "~/shared/i18n";
import { Badge } from "~/shared/ui/badge";
import { Card } from "~/shared/ui/card";

/**
 * A still life of the tonight screen, for the landing page only.
 *
 * Deliberately not the real `RecipeCard` (Phase 3): these are static props, no
 * data, no verdict engine. It shows the shape of the answer without pretending
 * the feature exists.
 */
export function TonightPreview() {
	const { t } = useTranslation();

	return (
		<div className="flex flex-col gap-3" aria-hidden="true">
			<p className="px-1 font-display text-sm font-bold tracking-wide text-content-muted uppercase">
				{t("landing.previewTitle")}
			</p>

			<Card className="flex flex-col gap-3">
				<div className="flex items-start justify-between gap-3">
					<div className="min-w-0">
						<p className="truncate font-display text-base font-semibold text-content-strong">
							{t("landing.previewRecipe1")}
						</p>
						<p className="mt-0.5 flex items-center gap-1 text-sm text-content-muted">
							<Clock className="size-3.5" />
							{t("landing.previewRecipe1Meta")}
						</p>
					</div>
					<Badge tone="have">{t("landing.previewReady")}</Badge>
				</div>
				<p className="squircle bg-status-have-soft px-3 py-2 text-sm font-medium text-status-have">
					{t("landing.previewRecipe1Note")}
				</p>
			</Card>

			<Card className="flex flex-col gap-3">
				<div className="flex items-start justify-between gap-3">
					<div className="min-w-0">
						<p className="truncate font-display text-base font-semibold text-content-strong">
							{t("landing.previewRecipe2")}
						</p>
						<p className="mt-0.5 flex items-center gap-1 text-sm text-content-muted">
							<Clock className="size-3.5" />
							{t("landing.previewRecipe2Meta")}
						</p>
					</div>
					<Badge tone="low">{t("landing.previewMissing")}</Badge>
				</div>
				<p className="text-sm text-content-muted">
					{t("landing.previewRecipe2Note")}
				</p>
				<div className="squircle flex h-12 items-center justify-center gap-2 bg-brand px-4 text-sm font-medium text-brand-content">
					<Plus className="size-4" />
					{t("landing.previewAdd")}
				</div>
			</Card>
		</div>
	);
}
