import { useQueryClient } from "@tanstack/react-query";
import { ChefHat } from "lucide-react";
import { useMemo, useState } from "react";
import {
	type CookedItemChange,
	type PantryItemDetail,
	useApplyCookedChanges,
} from "~/features/pantry";
import { useTranslation } from "~/shared/i18n";
import { formatQuantity, subtractQuantities } from "~/shared/lib/units";
import { Button } from "~/shared/ui/button";
import { recipeKeys } from "../queries/use-recipes";
import type { RecipeWithIngredients } from "../types";

type RowAction = "keep" | "deduct" | "low" | "out";

type CookedCandidate = {
	ingredientId: string;
	label: string;
	item: PantryItemDetail;
	subtract: {
		remaining: number;
		remainingText: string;
		unit: string | null;
	} | null;
	usedText: string | null;
};

export function CookedRecipePanel({
	householdId,
	recipe,
	pantry,
	onCancel,
	onDone,
}: {
	householdId: string;
	recipe: RecipeWithIngredients;
	pantry: PantryItemDetail[];
	onCancel: () => void;
	onDone: () => void;
}) {
	const { t } = useTranslation();
	const queryClient = useQueryClient();
	const applyMutation = useApplyCookedChanges();

	const candidates = useMemo<CookedCandidate[]>(() => {
		const byProduct = new Map(pantry.map((p) => [p.productId, p]));
		const seen = new Set<string>();
		const list: CookedCandidate[] = [];

		for (const ing of recipe.ingredients) {
			if (!ing.productId) continue;
			const item = byProduct.get(ing.productId);
			if (!item || item.status === "out" || seen.has(item.id)) continue;
			seen.add(item.id);

			const subtract = subtractQuantities({
				haveQuantity: item.quantity,
				haveUnit: item.unit,
				needQuantity: ing.quantity,
				needUnit: ing.unit,
			});
			const usedText = formatQuantity(ing.quantity, ing.unit);

			list.push({
				ingredientId: ing.id,
				label: item.productName,
				item,
				subtract,
				usedText,
			});
		}

		return list;
	}, [pantry, recipe.ingredients]);

	const [actions, setActions] = useState<Record<string, RowAction>>(() => {
		const initial: Record<string, RowAction> = {};
		for (const c of candidates) {
			if (c.subtract) {
				initial[c.item.id] = c.subtract.remaining <= 0 ? "out" : "deduct";
			} else {
				initial[c.item.id] = "keep";
			}
		}
		return initial;
	});

	const handleApply = () => {
		const changes: CookedItemChange[] = [];

		for (const c of candidates) {
			const action = actions[c.item.id] ?? "keep";
			if (action === "keep") continue;

			if (action === "deduct" && c.subtract) {
				changes.push({
					itemId: c.item.id,
					status: c.subtract.remaining <= 0 ? "out" : c.item.status,
					quantity: c.subtract.remainingText,
					unit: c.subtract.unit,
				});
			} else if (action === "low") {
				changes.push({ itemId: c.item.id, status: "low" });
			} else if (action === "out") {
				changes.push({ itemId: c.item.id, status: "out" });
			}
		}

		if (changes.length === 0) {
			onDone();
			return;
		}

		applyMutation.mutate(
			{ householdId, changes },
			{
				onSuccess: () => {
					queryClient.invalidateQueries({ queryKey: recipeKeys.all });
					onDone();
				},
			},
		);
	};

	const changedCount = candidates.filter(
		(c) => (actions[c.item.id] ?? "keep") !== "keep",
	).length;

	return (
		<div className="flex flex-col gap-4 py-1">
			<div className="flex items-start gap-2.5">
				<ChefHat
					className="mt-0.5 size-5 shrink-0 text-brand"
					aria-hidden="true"
				/>
				<div className="flex flex-col gap-0.5">
					<h3 className="text-sm font-bold text-content-strong">
						{t("recipe.cookedTitle")}
					</h3>
					<p className="text-xs text-content-muted">{t("recipe.cookedHint")}</p>
				</div>
			</div>

			{candidates.length === 0 ? (
				<p className="py-4 text-center text-sm text-content-muted">
					{t("recipe.cookedNone")}
				</p>
			) : (
				<ul className="flex flex-col gap-2">
					{candidates.map((c) => {
						const selected = actions[c.item.id] ?? "keep";
						const currentQty = formatQuantity(c.item.quantity, c.item.unit);

						return (
							<li
								key={c.item.id}
								className="flex flex-col gap-2 border border-line bg-surface-sunken p-3 squircle squircle-m18"
							>
								<div className="flex items-center justify-between gap-2">
									<span className="min-w-0 truncate text-sm font-semibold text-content-strong">
										{c.label}
									</span>
									{currentQty ? (
										<span className="shrink-0 text-xs text-content-muted">
											{currentQty}
										</span>
									) : null}
								</div>

								<div className="flex flex-wrap items-center gap-1.5">
									<Button
										type="button"
										size="sm"
										variant={selected === "keep" ? "default" : "outline"}
										className="h-8 px-2.5 text-xs"
										onClick={() =>
											setActions((prev) => ({ ...prev, [c.item.id]: "keep" }))
										}
									>
										{t("recipe.cookedKeep")}
									</Button>
									{c.subtract && c.usedText ? (
										<Button
											type="button"
											size="sm"
											variant={selected === "deduct" ? "default" : "outline"}
											className="h-8 px-2.5 text-xs"
											onClick={() =>
												setActions((prev) => ({
													...prev,
													[c.item.id]: "deduct",
												}))
											}
										>
											{t("recipe.cookedDeduct", { amount: c.usedText })}
										</Button>
									) : null}
									<Button
										type="button"
										size="sm"
										variant={selected === "low" ? "default" : "outline"}
										className="h-8 px-2.5 text-xs"
										onClick={() =>
											setActions((prev) => ({ ...prev, [c.item.id]: "low" }))
										}
									>
										{t("status.lowShort")}
									</Button>
									<Button
										type="button"
										size="sm"
										variant={selected === "out" ? "default" : "outline"}
										className="h-8 px-2.5 text-xs"
										onClick={() =>
											setActions((prev) => ({ ...prev, [c.item.id]: "out" }))
										}
									>
										{t("status.outShort")}
									</Button>
								</div>
							</li>
						);
					})}
				</ul>
			)}

			<div className="flex items-center justify-end gap-2 border-t border-line/40 pt-3">
				<Button
					type="button"
					variant="outline"
					size="sm"
					className="h-10 sm:h-9"
					onClick={onCancel}
				>
					{t("recipe.cookedCancel")}
				</Button>
				<Button
					type="button"
					size="sm"
					className="h-10 sm:h-9"
					loading={applyMutation.isPending}
					disabled={candidates.length === 0 || changedCount === 0}
					onClick={handleApply}
				>
					{t("recipe.cookedApply")}
				</Button>
			</div>
		</div>
	);
}
