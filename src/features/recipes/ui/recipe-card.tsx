import { AlertTriangle, Check, Clock, Heart, Users, X } from "lucide-react";
import { useTranslation } from "~/shared/i18n";
import { cn } from "~/shared/lib/utils";
import { Badge } from "~/shared/ui/badge";
import { Button } from "~/shared/ui/button";
import type { RecipeReadinessItem } from "../types";

export type RecipeCardProps = {
	recipe: RecipeReadinessItem;
	onSelect?: (recipeId: string) => void;
	onToggleFavourite?: (recipeId: string) => void;
	isTogglingFavourite?: boolean;
	className?: string;
};

export function RecipeCard({
	recipe,
	onSelect,
	onToggleFavourite,
	isTogglingFavourite = false,
	className,
}: RecipeCardProps) {
	const { t } = useTranslation();

	const verdictConfig = {
		ready: {
			tone: "have" as const,
			icon: Check,
			label: t("recipe.ready"),
		},
		almost: {
			tone: "low" as const,
			icon: AlertTriangle,
			label: t("recipe.missing", { count: recipe.missingCount }),
		},
		no: {
			tone: "out" as const,
			icon: X,
			label: t("recipe.missing", { count: recipe.missingCount }),
		},
	}[recipe.verdict];

	const VerdictIcon = verdictConfig.icon;

	return (
		<div
			className={cn(
				"group relative flex flex-col justify-between gap-3 p-4 text-left bg-surface-card border border-border-subtle squircle squircle-m22 shadow-soft hover:shadow-hover hover:border-brand/40 transition-all",
				className,
			)}
		>
			<div className="flex items-start justify-between gap-3">
				<div className="flex flex-col gap-1 min-w-0">
					<button
						type="button"
						onClick={() => onSelect?.(recipe.recipeId)}
						className="after:absolute after:inset-0 text-left text-base font-bold text-content-strong group-hover:text-brand transition-colors truncate focus:outline-none"
					>
						{recipe.title}
					</button>

					<div className="flex flex-wrap items-center gap-3 text-xs text-content-muted">
						{recipe.prepMinutes ? (
							<span className="flex items-center gap-1">
								<Clock className="size-3.5" aria-hidden="true" />
								<span>
									{t("recipe.prepMinutes", { count: recipe.prepMinutes })}
								</span>
							</span>
						) : null}

						{recipe.servings ? (
							<span className="flex items-center gap-1">
								<Users className="size-3.5" aria-hidden="true" />
								<span>
									{t("recipe.servingsCount", { count: recipe.servings })}
								</span>
							</span>
						) : null}
					</div>
				</div>

				{onToggleFavourite ? (
					<Button
						type="button"
						variant="ghost"
						size="icon"
						aria-label={
							recipe.isFavourite
								? t("recipe.unfavourite")
								: t("recipe.favourite")
						}
						disabled={isTogglingFavourite}
						onClick={(e) => {
							e.stopPropagation();
							onToggleFavourite(recipe.recipeId);
						}}
						className="relative z-10 h-11 w-11 shrink-0 -mr-2 -mt-2 text-content-muted hover:text-status-out transition-colors"
					>
						<Heart
							className={cn(
								"size-5",
								recipe.isFavourite
									? "fill-status-out text-status-out"
									: "text-content-muted",
							)}
						/>
					</Button>
				) : null}
			</div>

			<div className="flex flex-wrap items-center gap-2 pt-1 border-t border-border-subtle/60">
				<Badge tone={verdictConfig.tone} className="gap-1.5 py-1 px-2.5">
					<VerdictIcon className="size-3.5" aria-hidden="true" />
					<span>{verdictConfig.label}</span>
				</Badge>

				{recipe.unknownCount > 0 ? (
					<Badge tone="unknown" className="text-[11px] py-0.5 px-2">
						{t("recipe.unmapped", { count: recipe.unknownCount })}
					</Badge>
				) : null}
			</div>
		</div>
	);
}
