import { ChefHat } from "lucide-react";
import { useState } from "react";
import { usePantry } from "~/features/pantry";
import { useTranslation } from "~/shared/i18n";
import { compareQuantities } from "~/shared/lib/units";
import { Badge } from "~/shared/ui/badge";
import { Button } from "~/shared/ui/button";
import { ResponsiveModal } from "~/shared/ui/responsive-modal";
import { useRecipe } from "../queries/use-recipes";
import { CookedRecipePanel } from "./cooked-recipe-panel";
import { MissingList } from "./missing-list";

export function RecipeDetailModal({
	householdId,
	recipeId,
	open,
	onOpenChange,
}: {
	householdId: string;
	recipeId: string;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}) {
	const { t } = useTranslation();
	const [cooking, setCooking] = useState(false);
	const { data: recipe } = useRecipe(householdId, recipeId);
	const { data: pantry = [] } = usePantry(householdId);

	if (!recipe) return null;

	const pantryByProduct = new Map(pantry.map((p) => [p.productId, p]));

	return (
		<ResponsiveModal
			open={open}
			onOpenChange={(next) => {
				if (!next) setCooking(false);
				onOpenChange(next);
			}}
			title={recipe.title}
			description={
				recipe.prepMinutes
					? t("recipe.prepMinutes", { count: recipe.prepMinutes })
					: undefined
			}
		>
			{cooking ? (
				<CookedRecipePanel
					householdId={householdId}
					recipe={recipe}
					pantry={pantry}
					onCancel={() => setCooking(false)}
					onDone={() => {
						setCooking(false);
						onOpenChange(false);
					}}
				/>
			) : (
				<div className="flex flex-col gap-6 py-2">
					<div className="flex flex-col gap-3">
						<MissingList householdId={householdId} recipeId={recipeId} />
						<Button
							type="button"
							variant="secondary"
							className="h-11 w-full gap-2"
							onClick={() => setCooking(true)}
						>
							<ChefHat className="size-4" aria-hidden="true" />
							<span>{t("recipe.cookedAction")}</span>
						</Button>
					</div>

					{recipe.ingredients.length > 0 ? (
						<div className="flex flex-col gap-2 pt-4 border-t border-line">
							<span className="text-xs font-bold uppercase tracking-wider text-content-muted">
								{t("recipe.ingredientCount", {
									count: recipe.ingredients.length,
								})}
							</span>
							<ul className="flex flex-col gap-1.5 text-sm text-content-strong">
								{recipe.ingredients.map((ing) => {
									const stock = ing.productId
										? pantryByProduct.get(ing.productId)
										: undefined;
									const comparison = stock
										? compareQuantities({
												haveQuantity: stock.quantity,
												haveUnit: stock.unit,
												needQuantity: ing.quantity,
												needUnit: ing.unit,
											})
										: null;

									return (
										<li
											key={ing.id}
											className="flex items-center justify-between gap-2"
										>
											<span className="flex items-center gap-2 min-w-0">
												<span className="size-1.5 rounded-full bg-brand shrink-0" />
												<span className="truncate">{ing.rawText}</span>
											</span>
											{comparison?.status === "enough" ? (
												<Badge
													tone="have"
													className="shrink-0 text-[10px] normal-case tracking-normal"
												>
													{t("recipe.quantityEnough")}
												</Badge>
											) : comparison?.status === "short" ? (
												<Badge
													tone="low"
													className="shrink-0 text-[10px] normal-case tracking-normal"
												>
													{t("recipe.quantityShort", {
														amount: [comparison.shortBy, comparison.unit]
															.filter(Boolean)
															.join(" "),
													})}
												</Badge>
											) : null}
										</li>
									);
								})}
							</ul>
						</div>
					) : null}

					{recipe.instructions ? (
						<div className="flex flex-col gap-2 pt-4 border-t border-line">
							<span className="text-xs font-bold uppercase tracking-wider text-content-muted">
								{t("recipe.instructionsLabel")}
							</span>
							<p className="text-sm text-content-muted whitespace-pre-line">
								{recipe.instructions}
							</p>
						</div>
					) : null}
				</div>
			)}
		</ResponsiveModal>
	);
}
