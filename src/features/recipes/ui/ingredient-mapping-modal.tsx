import { CheckCircle2, Sparkles, Wand2 } from "lucide-react";
import toast from "react-hot-toast";
import { useTranslation } from "~/shared/i18n";
import { Button } from "~/shared/ui/button";
import { ResponsiveModal } from "~/shared/ui/responsive-modal";
import { useAutoMapIngredients } from "../queries/use-recipe-ai";
import { useRecipe } from "../queries/use-recipes";
import type { RecipeWithIngredients } from "../types";
import { IngredientMappingRow } from "./ingredient-mapping-row";

interface IngredientMappingModalProps {
	householdId: string;
	recipe: RecipeWithIngredients | null;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

export function IngredientMappingModal({
	householdId,
	recipe: initialRecipe,
	open,
	onOpenChange,
}: IngredientMappingModalProps) {
	const { t, locale } = useTranslation();
	const autoMap = useAutoMapIngredients();

	// Keep live query data so when an ingredient is mapped/unmapped, the modal updates instantly
	const { data: liveRecipe } = useRecipe(householdId, initialRecipe?.id ?? "");

	const recipe = liveRecipe ?? initialRecipe;
	if (!recipe) return null;

	const ingredients = recipe.ingredients;
	const total = ingredients.length;
	const mappedCount = ingredients.filter((ing) => ing.productId).length;
	const allMapped = total > 0 && mappedCount === total;
	const progressPercent =
		total > 0 ? Math.round((mappedCount / total) * 100) : 0;

	const handleAutoMap = () => {
		autoMap.mutate(
			{ householdId, recipeId: recipe.id, locale },
			{
				onSuccess: (result) => {
					if (!result.ok) {
						toast.error(t("recipe.autoMapError"));
						return;
					}
					if (result.appliedCount > 0) {
						toast.success(
							t("recipe.autoMapApplied", {
								count: String(result.appliedCount),
							}),
						);
					} else {
						toast(t("recipe.autoMapNone"));
					}
				},
				onError: () => toast.error(t("recipe.autoMapError")),
			},
		);
	};

	return (
		<ResponsiveModal
			open={open}
			onOpenChange={onOpenChange}
			title={`${t("recipe.mappingTitle")} · ${recipe.title}`}
			description={t("recipe.mappingDescription")}
			className="max-w-xl"
		>
			<div className="flex flex-col gap-5 p-4 sm:p-6">
				{/* Progress header */}
				<div className="flex flex-col gap-2 rounded-xl border border-line bg-surface-sunken/60 p-3.5">
					<div className="flex items-center justify-between text-xs">
						<span className="font-semibold text-content-strong flex items-center gap-1.5">
							{allMapped ? (
								<CheckCircle2 className="size-4 text-status-have" />
							) : (
								<Sparkles className="size-4 text-brand" />
							)}
							<span>
								{t("recipe.mappingProgress", {
									mapped: mappedCount,
									total,
								})}
							</span>
						</span>
						<span className="font-bold text-content-subtle">
							{progressPercent}%
						</span>
					</div>

					{/* Progress bar */}
					<div className="h-2 w-full overflow-hidden rounded-full bg-surface-raised border border-line/40">
						<div
							className="h-full bg-brand transition-all duration-300"
							style={{ width: `${progressPercent}%` }}
						/>
					</div>

					{allMapped ? (
						<p className="text-[11px] font-medium text-status-have">
							{t("recipe.allMapped")}
						</p>
					) : null}
				</div>

				{/* Ingredient rows list */}
				<div className="flex flex-col gap-2.5 max-h-[50vh] overflow-y-auto pr-1">
					{ingredients.map((ing) => (
						<IngredientMappingRow
							key={ing.id}
							householdId={householdId}
							recipeId={recipe.id}
							ingredient={ing}
						/>
					))}
				</div>

				{/* Modal Footer */}
				<div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-line/40">
					{!allMapped ? (
						<Button
							type="button"
							variant="secondary"
							size="sm"
							loading={autoMap.isPending}
							onClick={handleAutoMap}
							className="h-10 gap-1.5 sm:h-9"
						>
							<Wand2 className="size-4" aria-hidden="true" />
							<span>
								{autoMap.isPending
									? t("recipe.autoMapRunning")
									: t("recipe.autoMapAction")}
							</span>
						</Button>
					) : (
						<span />
					)}
					<Button onClick={() => onOpenChange(false)}>
						{t("recipe.close")}
					</Button>
				</div>
			</div>
		</ResponsiveModal>
	);
}
