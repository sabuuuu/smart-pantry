import {
	CalendarDays,
	Clock,
	CookingPot,
	Sparkles,
	Sunrise,
	Wand2,
} from "lucide-react";
import { useState } from "react";
import { DigestModal } from "~/features/digest";
import { useTranslation } from "~/shared/i18n";
import { cn } from "~/shared/lib/utils";
import { Button } from "~/shared/ui/button";
import { EmptyState } from "~/shared/ui/empty-state";
import {
	useHouseholdReadiness,
	useToggleFavouriteRecipe,
} from "../queries/use-recipes";
import type { RecipeReadinessItem } from "../types";
import { MealPlanView } from "./meal-plan-view";
import { PantryIdeasModal } from "./pantry-ideas-modal";
import { RecipeCard } from "./recipe-card";
import { RecipeDetailModal } from "./recipe-detail-modal";

export type TonightViewProps = {
	householdId: string;
	onAddWeekMissing?: (recipeIds: string[]) => void;
	isAddingWeekMissing?: boolean;
	className?: string;
};

export function TonightView({
	householdId,
	onAddWeekMissing,
	isAddingWeekMissing = false,
	className,
}: TonightViewProps) {
	const { t } = useTranslation();
	const [subView, setSubView] = useState<"tonight" | "week">("tonight");
	const [quickOnly, setQuickOnly] = useState(false);
	const [selectedRecipeId, setSelectedRecipeId] = useState<string | null>(null);
	const [showDigest, setShowDigest] = useState(false);
	const [showIdeas, setShowIdeas] = useState(false);

	const { data: recipes = [], isLoading } = useHouseholdReadiness(householdId, {
		maxMinutes: quickOnly ? 30 : undefined,
	});

	const toggleFavourite = useToggleFavouriteRecipe();

	const readyRecipes = recipes.filter(
		(r: RecipeReadinessItem) => r.verdict === "ready",
	);
	const almostRecipes = recipes.filter(
		(r: RecipeReadinessItem) => r.verdict === "almost",
	);
	const noRecipes = recipes.filter(
		(r: RecipeReadinessItem) => r.verdict === "no",
	);

	return (
		<div className={cn("flex flex-col gap-6", className)}>
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div className="flex flex-col">
					<div className="flex items-center gap-2">
						<Sparkles className="size-5 text-brand" aria-hidden="true" />
						<h2 className="text-xl font-bold tracking-tight text-content-strong">
							{t("recipe.tonightTitle")}
						</h2>
					</div>
					<p className="text-sm text-content-muted">
						{t("recipe.tonightSubtitle")}
					</p>
				</div>

				<div className="flex w-full items-center gap-1 bg-surface-sunken p-1 squircle squircle-m18 sm:w-auto">
					<Button
						variant={subView === "tonight" ? "default" : "ghost"}
						size="sm"
						onClick={() => setSubView("tonight")}
						className="h-9 flex-1 gap-1.5 px-3 text-xs font-medium sm:h-8 sm:flex-none"
					>
						<Sparkles className="size-3.5" aria-hidden="true" />
						<span>{t("recipe.viewTonight")}</span>
					</Button>
					<Button
						variant={subView === "week" ? "default" : "ghost"}
						size="sm"
						onClick={() => setSubView("week")}
						className="h-9 flex-1 gap-1.5 px-3 text-xs font-medium sm:h-8 sm:flex-none"
					>
						<CalendarDays className="size-3.5" aria-hidden="true" />
						<span>{t("recipe.viewWeek")}</span>
					</Button>
				</div>
			</div>

			{subView === "week" ? (
				<MealPlanView
					householdId={householdId}
					onAddWeekMissing={onAddWeekMissing}
					isAddingMissing={isAddingWeekMissing}
				/>
			) : (
				<>
					<div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
						<Button
							variant="default"
							size="sm"
							onClick={() => setShowIdeas(true)}
							className="h-10 flex-1 gap-1.5 px-3 text-xs font-medium sm:h-8 sm:flex-none sm:px-2.5"
						>
							<Wand2 className="size-3.5 shrink-0" aria-hidden="true" />
							<span className="truncate">{t("recipe.ideasAction")}</span>
						</Button>
						<Button
							variant="outline"
							size="sm"
							onClick={() => setShowDigest(true)}
							className="h-10 flex-1 gap-1.5 px-3 text-xs font-medium sm:h-8 sm:flex-none sm:px-2.5"
						>
							<Sunrise className="size-3.5 shrink-0 text-brand" />
							<span className="truncate">{t("digest.actionPreview")}</span>
						</Button>

						<div className="flex w-full items-center gap-1 bg-surface-sunken p-1 squircle squircle-m18 sm:w-auto">
							<Button
								variant={!quickOnly ? "default" : "ghost"}
								size="sm"
								onClick={() => setQuickOnly(false)}
								className="h-9 flex-1 px-3 text-xs font-medium sm:h-8 sm:flex-none"
							>
								{t("recipe.allFilter")}
							</Button>
							<Button
								variant={quickOnly ? "default" : "ghost"}
								size="sm"
								onClick={() => setQuickOnly(true)}
								className="h-9 flex-1 gap-1 px-3 text-xs font-medium sm:h-8 sm:flex-none"
							>
								<Clock className="size-3" />
								<span>{t("recipe.quickFilter")}</span>
							</Button>
						</div>
					</div>

					{recipes.length === 0 && !isLoading ? (
						<EmptyState
							icon={CookingPot}
							title={t("recipe.tonightEmptyTitle")}
							body={t("recipe.tonightEmptyBody")}
							className="py-12"
						/>
					) : (
						<div className="flex flex-col gap-8">
							{readyRecipes.length > 0 ? (
								<div className="flex flex-col gap-3">
									<div className="flex items-center gap-2">
										<div className="size-2.5 rounded-full bg-status-have" />
										<h3 className="text-sm font-bold uppercase tracking-wider text-content-strong">
											{t("recipe.readyGroup")} ({readyRecipes.length})
										</h3>
									</div>
									<div className="grid grid-cols-1 md:grid-cols-2 gap-3">
										{readyRecipes.map((recipe: RecipeReadinessItem) => (
											<RecipeCard
												key={recipe.recipeId}
												recipe={recipe}
												onSelect={(id) => setSelectedRecipeId(id)}
												onToggleFavourite={(id) =>
													toggleFavourite.mutate({
														householdId,
														recipeId: id,
														isFavourite: !recipe.isFavourite,
													})
												}
												isTogglingFavourite={toggleFavourite.isPending}
											/>
										))}
									</div>
								</div>
							) : null}

							{almostRecipes.length > 0 ? (
								<div className="flex flex-col gap-3">
									<div className="flex items-center gap-2">
										<div className="size-2.5 rounded-full bg-status-low" />
										<h3 className="text-sm font-bold uppercase tracking-wider text-content-strong">
											{t("recipe.almostGroup")} ({almostRecipes.length})
										</h3>
									</div>
									<div className="grid grid-cols-1 md:grid-cols-2 gap-3">
										{almostRecipes.map((recipe: RecipeReadinessItem) => (
											<RecipeCard
												key={recipe.recipeId}
												recipe={recipe}
												onSelect={(id) => setSelectedRecipeId(id)}
												onToggleFavourite={(id) =>
													toggleFavourite.mutate({
														householdId,
														recipeId: id,
														isFavourite: !recipe.isFavourite,
													})
												}
												isTogglingFavourite={toggleFavourite.isPending}
											/>
										))}
									</div>
								</div>
							) : null}

							{noRecipes.length > 0 ? (
								<div className="flex flex-col gap-3">
									<div className="flex items-center gap-2">
										<div className="size-2.5 rounded-full bg-status-out" />
										<h3 className="text-sm font-bold uppercase tracking-wider text-content-strong">
											{t("recipe.noGroup")} ({noRecipes.length})
										</h3>
									</div>
									<div className="grid grid-cols-1 md:grid-cols-2 gap-3">
										{noRecipes.map((recipe: RecipeReadinessItem) => (
											<RecipeCard
												key={recipe.recipeId}
												recipe={recipe}
												onSelect={(id) => setSelectedRecipeId(id)}
												onToggleFavourite={(id) =>
													toggleFavourite.mutate({
														householdId,
														recipeId: id,
														isFavourite: !recipe.isFavourite,
													})
												}
												isTogglingFavourite={toggleFavourite.isPending}
											/>
										))}
									</div>
								</div>
							) : null}
						</div>
					)}
				</>
			)}

			{selectedRecipeId ? (
				<RecipeDetailModal
					householdId={householdId}
					recipeId={selectedRecipeId}
					open={Boolean(selectedRecipeId)}
					onOpenChange={(open) => {
						if (!open) setSelectedRecipeId(null);
					}}
				/>
			) : null}

			<DigestModal
				householdId={householdId}
				open={showDigest}
				onOpenChange={setShowDigest}
			/>
			<PantryIdeasModal
				householdId={householdId}
				open={showIdeas}
				onOpenChange={setShowIdeas}
			/>
		</div>
	);
}
