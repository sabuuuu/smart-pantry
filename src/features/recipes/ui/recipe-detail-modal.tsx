import { ChefHat, Minus, Pencil, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { usePantry } from "~/features/pantry";
import { useTranslation } from "~/shared/i18n";
import {
	compareQuantities,
	formatQuantity,
	parseQuantity,
} from "~/shared/lib/units";
import { Badge } from "~/shared/ui/badge";
import { Button } from "~/shared/ui/button";
import { ResponsiveModal } from "~/shared/ui/responsive-modal";
import { useRecipe } from "../queries/use-recipes";
import { CookedRecipePanel } from "./cooked-recipe-panel";
import { MissingList } from "./missing-list";
import { RecipeEntryModal } from "./recipe-entry-modal";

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
	const [editing, setEditing] = useState(false);
	const { data: recipe } = useRecipe(householdId, recipeId);
	const { data: pantry = [] } = usePantry(householdId);

	const baseServings =
		recipe?.servings && recipe.servings > 0 ? recipe.servings : 1;
	const [targetServings, setTargetServings] = useState(baseServings);

	useEffect(() => {
		setTargetServings(baseServings);
	}, [baseServings]);

	if (!recipe) return null;

	const scaleFactor = baseServings > 0 ? targetServings / baseServings : 1;
	const isScaled = scaleFactor !== 1;
	const pantryByProduct = new Map(pantry.map((p) => [p.productId, p]));

	return (
		<>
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
					<div className="flex flex-col gap-5 py-2">
						<div className="flex flex-col gap-3">
							<MissingList householdId={householdId} recipeId={recipeId} />
							<div className="grid grid-cols-[1fr_auto] gap-2">
								<Button
									type="button"
									variant="secondary"
									className="h-11 gap-2"
									onClick={() => setCooking(true)}
								>
									<ChefHat className="size-4" aria-hidden="true" />
									<span>{t("recipe.cookedAction")}</span>
								</Button>
								<Button
									type="button"
									variant="outline"
									size="icon"
									aria-label={t("recipe.editRecipe")}
									className="h-11 w-11"
									onClick={() => setEditing(true)}
								>
									<Pencil className="size-4" aria-hidden="true" />
								</Button>
							</div>
						</div>

						{recipe.ingredients.length > 0 ? (
							<div className="flex flex-col gap-2.5 pt-4 border-t border-line">
								<div className="flex flex-wrap items-center justify-between gap-2">
									<span className="text-xs font-bold uppercase tracking-wider text-content-muted">
										{t("recipe.ingredientCount", {
											count: recipe.ingredients.length,
										})}
									</span>

									{/* Serving scaler */}
									<div className="flex items-center gap-1.5">
										<div className="flex items-center gap-1 bg-surface-sunken p-0.5 squircle squircle-m18">
											<Button
												type="button"
												variant="ghost"
												size="icon"
												aria-label="-"
												className="h-7 w-7"
												disabled={targetServings <= 1}
												onClick={() =>
													setTargetServings((n) => Math.max(1, n - 1))
												}
											>
												<Minus className="size-3.5" aria-hidden="true" />
											</Button>
											<span className="min-w-18 px-1 text-center text-xs font-semibold text-content-strong">
												{t("recipe.servingsCount", { count: targetServings })}
											</span>
											<Button
												type="button"
												variant="ghost"
												size="icon"
												aria-label="+"
												className="h-7 w-7"
												disabled={targetServings >= 24}
												onClick={() =>
													setTargetServings((n) => Math.min(24, n + 1))
												}
											>
												<Plus className="size-3.5" aria-hidden="true" />
											</Button>
										</div>
										{isScaled ? (
											<Button
												type="button"
												variant="ghost"
												size="sm"
												className="h-7 px-2 text-xs text-content-muted"
												onClick={() => setTargetServings(baseServings)}
											>
												{t("recipe.scaleReset")}
											</Button>
										) : null}
									</div>
								</div>

								<ul className="flex flex-col gap-1.5 text-sm text-content-strong">
									{recipe.ingredients.map((ing) => {
										const parsedNeed = parseQuantity(ing.quantity);
										const scaledNeed =
											parsedNeed !== null
												? Math.round(parsedNeed * scaleFactor * 100) / 100
												: null;
										const scaledQtyText =
											isScaled && scaledNeed !== null
												? formatQuantity(scaledNeed, ing.unit)
												: null;
										const stock = ing.productId
											? pantryByProduct.get(ing.productId)
											: undefined;
										const comparison = stock
											? compareQuantities({
													haveQuantity: stock.quantity,
													haveUnit: stock.unit,
													needQuantity: scaledNeed ?? ing.quantity,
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
													{scaledQtyText ? (
														<Badge
															tone="brand"
															className="shrink-0 text-xs normal-case tracking-normal"
														>
															{scaledQtyText}
														</Badge>
													) : null}
												</span>
												{comparison?.status === "enough" ? (
													<Badge
														tone="have"
														className="shrink-0 text-xs normal-case tracking-normal"
													>
														{t("recipe.quantityEnough")}
													</Badge>
												) : comparison?.status === "short" ? (
													<Badge
														tone="low"
														className="shrink-0 text-xs normal-case tracking-normal"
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

			<RecipeEntryModal
				householdId={householdId}
				open={editing}
				recipe={recipe}
				onOpenChange={setEditing}
			/>
		</>
	);
}
