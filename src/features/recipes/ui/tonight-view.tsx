import { Clock, CookingPot, Sparkles, Sunrise, Wand2 } from "lucide-react";
import { useState } from "react";
import { DigestModal } from "~/features/digest";
import { useTranslation } from "~/shared/i18n";
import { cn } from "~/shared/lib/utils";
import { Button } from "~/shared/ui/button";
import { EmptyState } from "~/shared/ui/empty-state";
import { ResponsiveModal } from "~/shared/ui/responsive-modal";
import {
	useHouseholdReadiness,
	useRecipe,
	useToggleFavouriteRecipe,
} from "../queries/use-recipes";
import type { RecipeReadinessItem } from "../types";
import { MissingList } from "./missing-list";
import { PantryIdeasModal } from "./pantry-ideas-modal";
import { RecipeCard } from "./recipe-card";

export type TonightViewProps = {
	householdId: string;
	className?: string;
};

export function TonightView({ householdId, className }: TonightViewProps) {
	const { t } = useTranslation();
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
			{/* Header & Quick Filter */}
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

				<div className="flex flex-wrap items-center gap-2">
					<Button
						variant="default"
						size="sm"
						onClick={() => setShowIdeas(true)}
						className="h-8 px-2.5 text-xs font-medium gap-1.5"
					>
						<Wand2 className="size-3.5" aria-hidden="true" />
						<span>{t("recipe.ideasAction")}</span>
					</Button>
					<Button
						variant="outline"
						size="sm"
						onClick={() => setShowDigest(true)}
						className="h-8 px-2.5 text-xs font-medium gap-1.5"
					>
						<Sunrise className="size-3.5 text-brand" />
						<span>{t("digest.actionPreview")}</span>
					</Button>

					<div className="flex items-center gap-1 p-1 bg-surface-sunken squircle squircle-m18">
						<Button
							variant={!quickOnly ? "default" : "ghost"}
							size="sm"
							onClick={() => setQuickOnly(false)}
							className="h-8 px-3 text-xs font-medium"
						>
							{t("recipe.allFilter")}
						</Button>
						<Button
							variant={quickOnly ? "default" : "ghost"}
							size="sm"
							onClick={() => setQuickOnly(true)}
							className="h-8 px-3 text-xs font-medium gap-1"
						>
							<Clock className="size-3" />
							<span>{t("recipe.quickFilter")}</span>
						</Button>
					</div>
				</div>
			</div>

			{/* Empty State */}
			{recipes.length === 0 && !isLoading ? (
				<EmptyState
					icon={CookingPot}
					title={t("recipe.tonightEmptyTitle")}
					body={t("recipe.tonightEmptyBody")}
					className="py-12"
				/>
			) : (
				<div className="flex flex-col gap-8">
					{/* Ready Section */}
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

					{/* Almost Section */}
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

					{/* Need Groceries Section */}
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

			{/* Recipe Details & Missing Items Modal */}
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

			{/* Morning Briefing Modal */}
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

function RecipeDetailModal({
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
	const { data: recipe } = useRecipe(householdId, recipeId);

	if (!recipe) return null;

	return (
		<ResponsiveModal
			open={open}
			onOpenChange={onOpenChange}
			title={recipe.title}
			description={
				recipe.prepMinutes
					? t("recipe.prepMinutes", { count: recipe.prepMinutes })
					: undefined
			}
		>
			<div className="flex flex-col gap-6 py-2">
				{/* Missing Ingredients & 1-tap Shopping Action */}
				<MissingList householdId={householdId} recipeId={recipeId} />

				{/* All Ingredients */}
				{recipe.ingredients.length > 0 ? (
					<div className="flex flex-col gap-2 pt-4 border-t border-line">
						<span className="text-xs font-bold uppercase tracking-wider text-content-muted">
							{t("recipe.ingredientCount", {
								count: recipe.ingredients.length,
							})}
						</span>
						<ul className="flex flex-col gap-1.5 text-sm text-content-strong">
							{recipe.ingredients.map((ing) => (
								<li key={ing.id} className="flex items-center gap-2">
									<span className="size-1.5 rounded-full bg-brand shrink-0" />
									<span>{ing.rawText}</span>
								</li>
							))}
						</ul>
					</div>
				) : null}

				{/* Instructions if present */}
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
		</ResponsiveModal>
	);
}
