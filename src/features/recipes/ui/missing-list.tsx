import { Check, Plus, ShoppingCart, Sparkles } from "lucide-react";
import { useState } from "react";
import { useAddMissingToShopping } from "~/features/shopping";
import { useTranslation } from "~/shared/i18n";
import { cn } from "~/shared/lib/utils";
import { Button } from "~/shared/ui/button";
import { StatusBadge } from "~/shared/ui/status-badge";
import { useMissingSubstitutions } from "../queries/use-recipe-ai";
import { useMissingForRecipe } from "../queries/use-recipes";
import type { SubstitutionSuggestion } from "../services/substitutions-service";
import type { MissingIngredient } from "../types";

export type MissingListProps = {
	householdId: string;
	recipeId: string;
	onAdded?: () => void;
	className?: string;
};

export function MissingList({
	householdId,
	recipeId,
	onAdded,
	className,
}: MissingListProps) {
	const { t, locale } = useTranslation();
	const [justAdded, setJustAdded] = useState(false);
	const [swaps, setSwaps] = useState<SubstitutionSuggestion[] | null>(null);
	const [swapError, setSwapError] = useState(false);

	const { data: missing = [], isLoading } = useMissingForRecipe(
		householdId,
		recipeId,
	);
	const addMissing = useAddMissingToShopping();
	const substitutions = useMissingSubstitutions();

	const handleSuggestSwaps = () => {
		setSwapError(false);
		substitutions.mutate(
			{ householdId, recipeId, locale },
			{
				onSuccess: (res) => {
					if (!res.ok) {
						setSwapError(true);
						return;
					}
					setSwaps(res.substitutions);
				},
				onError: () => setSwapError(true),
			},
		);
	};

	const handleAddAll = () => {
		addMissing.mutate(
			{ householdId, recipeId },
			{
				onSuccess: () => {
					setJustAdded(true);
					onAdded?.();
					setTimeout(() => setJustAdded(false), 3000);
				},
			},
		);
	};

	if (isLoading) {
		return (
			<div className={cn("flex flex-col gap-2 py-4", className)}>
				<div className="h-10 bg-surface-sunken squircle squircle-m15 animate-pulse" />
				<div className="h-10 bg-surface-sunken squircle squircle-m15 animate-pulse" />
			</div>
		);
	}

	if (missing.length === 0) {
		return (
			<div
				className={cn(
					"flex items-center gap-2 p-3 bg-status-have-soft text-status-have squircle squircle-m18",
					className,
				)}
			>
				<Check className="size-4 shrink-0 stroke-[3]" />
				<span className="text-sm font-medium">{t("recipe.allInStock")}</span>
			</div>
		);
	}

	return (
		<div className={cn("flex flex-col gap-4", className)}>
			<div className="flex items-center justify-between">
				<span className="text-xs font-bold uppercase tracking-wider text-content-muted">
					{t("recipe.missingIngredients")} ({missing.length})
				</span>
			</div>

			<div className="flex flex-col gap-2">
				{missing.map((item: MissingIngredient) => (
					<div
						key={item.ingredientId}
						className="flex items-center justify-between gap-3 p-3 bg-surface-raised border border-line squircle squircle-m18 shadow-soft"
					>
						<div className="flex flex-col min-w-0">
							<span className="text-sm font-medium text-content-strong truncate">
								{item.productName ?? item.rawText}
							</span>
							{item.productName && item.productName !== item.rawText ? (
								<span className="text-xs text-content-muted truncate">
									{item.rawText}
								</span>
							) : null}
						</div>

						<StatusBadge status="out" className="shrink-0" />
					</div>
				))}
			</div>

			<Button
				type="button"
				variant="outline"
				loading={substitutions.isPending}
				onClick={handleSuggestSwaps}
				className="h-11 w-full gap-2 text-sm font-medium"
			>
				<Sparkles className="size-4 text-brand" aria-hidden="true" />
				<span>
					{substitutions.isPending
						? t("recipe.substitutionsLoading")
						: t("recipe.substitutionsAction")}
				</span>
			</Button>

			{swapError ? (
				<p className="text-xs font-medium text-status-out">
					{t("recipe.substitutionsError")}
				</p>
			) : swaps ? (
				<div className="flex flex-col gap-2 border border-line bg-surface-sunken p-3 squircle squircle-m18">
					<span className="flex items-center gap-1.5 text-xs font-semibold text-content-strong">
						<Sparkles className="size-3.5 text-brand" aria-hidden="true" />
						{t("recipe.substitutionsTitle")}
					</span>
					{swaps.length === 0 ? (
						<p className="text-xs text-content-muted">
							{t("recipe.substitutionsEmpty")}
						</p>
					) : (
						<ul className="flex flex-col gap-2">
							{swaps.map((s) => (
								<li key={`${s.missing}-${s.substitute}`} className="text-xs">
									<p className="font-semibold text-content-strong">
										{s.missing} → {s.substitute}
									</p>
									{s.note ? (
										<p className="text-content-muted">{s.note}</p>
									) : null}
								</li>
							))}
						</ul>
					)}
				</div>
			) : null}

			<Button
				type="button"
				onClick={handleAddAll}
				disabled={addMissing.isPending || justAdded}
				className="h-12 w-full gap-2 text-sm font-medium mt-1"
			>
				{justAdded ? (
					<>
						<Check className="size-4" />
						<span>{t("recipe.addedToShopping")}</span>
					</>
				) : addMissing.isPending ? (
					<>
						<ShoppingCart className="size-4 animate-bounce" />
						<span>{t("recipe.addingToShopping")}</span>
					</>
				) : (
					<>
						<Plus className="size-4" />
						<span>{t("recipe.addAllToShopping")}</span>
					</>
				)}
			</Button>
		</div>
	);
}
