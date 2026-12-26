import {
	Clock,
	Folder,
	Pencil,
	Sparkles,
	Star,
	Trash2,
	Users,
	UtensilsCrossed,
} from "lucide-react";
import { useTranslation } from "~/shared/i18n";
import { Badge } from "~/shared/ui/badge";
import { Button } from "~/shared/ui/button";
import { Card } from "~/shared/ui/card";
import type { RecipeWithIngredients } from "../types";

export function RecipeListCard({
	recipe,
	folderNames,
	onToggleFavourite,
	onEdit,
	onOpenMapping,
	onOpenFolders,
	onDelete,
}: {
	recipe: RecipeWithIngredients;
	folderNames: string[];
	onToggleFavourite: () => void;
	onEdit: () => void;
	onOpenMapping: () => void;
	onOpenFolders: () => void;
	onDelete: () => void;
}) {
	const { t } = useTranslation();
	const unmappedCount = recipe.ingredients.filter(
		(ing) => !ing.productId,
	).length;

	return (
		<Card className="flex flex-col justify-between gap-4 p-5 transition-all hover:shadow-soft">
			<div className="flex flex-col gap-3">
				<div className="flex items-start justify-between gap-2">
					<h3 className="text-base font-bold text-content-strong leading-snug line-clamp-2">
						{recipe.title}
					</h3>
					<button
						type="button"
						onClick={onToggleFavourite}
						className="p-1 text-content-subtle hover:text-status-low transition-colors"
						aria-label={
							recipe.isFavourite
								? t("recipe.unfavourite")
								: t("recipe.favourite")
						}
					>
						<Star
							className={`size-4.5 ${
								recipe.isFavourite
									? "fill-status-low text-status-low"
									: "text-content-subtle"
							}`}
						/>
					</button>
				</div>

				<div className="flex flex-wrap items-center gap-2">
					{recipe.prepMinutes ? (
						<span className="inline-flex items-center gap-1 text-xs text-content-subtle">
							<Clock className="size-3.5" />
							<span>
								{t("recipe.prepMinutes", { count: recipe.prepMinutes })}
							</span>
						</span>
					) : null}

					{recipe.servings ? (
						<span className="inline-flex items-center gap-1 text-xs text-content-subtle">
							<Users className="size-3.5" />
							<span>
								{t("recipe.servingsCount", { count: recipe.servings })}
							</span>
						</span>
					) : null}

					<span className="inline-flex items-center gap-1 text-xs text-content-subtle">
						<UtensilsCrossed className="size-3.5" />
						<span>
							{t("recipe.ingredientCount", {
								count: recipe.ingredients.length,
							})}
						</span>
					</span>
				</div>

				{folderNames.length > 0 ? (
					<div className="flex flex-wrap gap-1">
						{folderNames.slice(0, 3).map((name) => (
							<Badge
								key={name}
								tone="brand"
								className="gap-1 px-2 py-0.5 text-[10px] normal-case tracking-normal"
							>
								<Folder className="size-2.5" aria-hidden="true" />
								<span>{name}</span>
							</Badge>
						))}
						{folderNames.length > 3 ? (
							<Badge
								tone="brand"
								className="px-2 py-0.5 text-[10px] normal-case tracking-normal"
							>
								+{folderNames.length - 3}
							</Badge>
						) : null}
					</div>
				) : null}

				<div className="flex flex-wrap gap-1.5 pt-1">
					{recipe.ingredients.slice(0, 4).map((ing) => (
						<span
							key={ing.id}
							className="inline-block max-w-37.5 truncate px-2 py-0.5 text-[11px] bg-surface-sunken text-content-muted squircle squircle-m18"
						>
							{ing.rawText}
						</span>
					))}
					{recipe.ingredients.length > 4 ? (
						<span className="px-1.5 py-0.5 text-[10px] text-content-subtle">
							+{recipe.ingredients.length - 4}
						</span>
					) : null}
				</div>
			</div>

			<div className="flex items-center justify-between border-t border-line/50 pt-3 text-xs">
				<div className="flex items-center gap-2">
					<button
						type="button"
						onClick={onOpenMapping}
						className="inline-flex items-center gap-1.5 hover:opacity-80 transition-opacity"
					>
						{unmappedCount > 0 ? (
							<Badge tone="unknown" className="cursor-pointer">
								{t("recipe.unmapped", { count: unmappedCount })}
							</Badge>
						) : (
							<Badge tone="have" className="cursor-pointer">
								{t("recipe.ready")}
							</Badge>
						)}
					</button>

					<Button
						variant="ghost"
						size="sm"
						className="h-6 px-2 text-[11px] font-medium gap-1 text-brand hover:text-brand hover:bg-brand-muted"
						onClick={onOpenMapping}
					>
						<Sparkles className="size-3" />
						<span>
							{unmappedCount > 0 ? t("recipe.mapAction") : t("recipe.change")}
						</span>
					</Button>
				</div>

				<div className="flex items-center gap-0.5">
					<button
						type="button"
						onClick={onEdit}
						className="p-1.5 text-content-subtle hover:text-brand transition-colors"
						aria-label={t("recipe.editRecipe")}
					>
						<Pencil className="size-4" />
					</button>
					<button
						type="button"
						onClick={onOpenFolders}
						className="p-1.5 text-content-subtle hover:text-brand transition-colors"
						aria-label={t("recipe.assignFoldersTitle")}
					>
						<Folder className="size-4" />
					</button>
					<button
						type="button"
						onClick={onDelete}
						className="p-1.5 text-content-subtle hover:text-destructive transition-colors"
						aria-label={t("recipe.delete")}
					>
						<Trash2 className="size-4" />
					</button>
				</div>
			</div>
		</Card>
	);
}
