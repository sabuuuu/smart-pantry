import {
	Clock,
	Globe,
	Plus,
	Sparkles,
	Star,
	Trash2,
	Users,
	UtensilsCrossed,
} from "lucide-react";
import { useState } from "react";
import { useTranslation } from "~/shared/i18n";
import { Badge } from "~/shared/ui/badge";
import { Button } from "~/shared/ui/button";
import { Card } from "~/shared/ui/card";
import { EmptyState } from "~/shared/ui/empty-state";
import {
	useDeleteRecipe,
	useRecipes,
	useToggleFavouriteRecipe,
} from "../queries/use-recipes";
import type { RecipeWithIngredients } from "../types";
import { IngredientMappingModal } from "./ingredient-mapping-modal";
import { RecipeEntryModal } from "./recipe-entry-modal";
import { RecipeImportModal } from "./recipe-import-modal";

interface RecipeListProps {
	householdId: string;
}

export function RecipeList({ householdId }: RecipeListProps) {
	const { t } = useTranslation();
	const [entryModalOpen, setEntryModalOpen] = useState(false);
	const [importModalOpen, setImportModalOpen] = useState(false);
	const [mappingRecipe, setMappingRecipe] =
		useState<RecipeWithIngredients | null>(null);

	const { data: recipes, isLoading } = useRecipes(householdId);
	const toggleFavourite = useToggleFavouriteRecipe();
	const deleteRecipe = useDeleteRecipe();

	if (isLoading) {
		return (
			<div className="flex flex-col gap-4">
				<div className="h-10 w-48 animate-pulse bg-surface-raised squircle squircle-m18" />
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{[1, 2, 3].map((n) => (
						<div
							key={n}
							className="h-44 animate-pulse bg-surface-raised squircle squircle-m3"
						/>
					))}
				</div>
			</div>
		);
	}

	const hasRecipes = Boolean(recipes && recipes.length > 0);

	return (
		<div className="flex flex-col gap-6">
			{/* Top header action bar */}
			<div className="flex items-center justify-between gap-4">
				<div>
					<h2 className="text-xl font-bold text-content-strong">
						{t("recipe.title")}
					</h2>
					<p className="text-xs text-content-subtle">{t("recipe.subtitle")}</p>
				</div>
				<div className="flex items-center gap-2">
					<Button
						variant="outline"
						onClick={() => setImportModalOpen(true)}
						className="gap-1.5 shadow-soft"
						size="sm"
					>
						<Globe className="size-4" />
						<span>{t("recipe.importUrl")}</span>
					</Button>
					<Button
						onClick={() => setEntryModalOpen(true)}
						className="gap-1.5 shadow-soft"
						size="sm"
					>
						<Plus className="size-4" />
						<span>{t("recipe.addRecipe")}</span>
					</Button>
				</div>
			</div>

			{/* Content list or EmptyState */}
			{!hasRecipes ? (
				<EmptyState
					icon={UtensilsCrossed}
					title={t("recipe.emptyTitle")}
					body={t("recipe.emptyBody")}
					action={
						<div className="flex flex-wrap items-center justify-center gap-2">
							<Button
								variant="outline"
								onClick={() => setImportModalOpen(true)}
								className="gap-2"
							>
								<Globe className="size-4" />
								<span>{t("recipe.importUrl")}</span>
							</Button>
							<Button onClick={() => setEntryModalOpen(true)} className="gap-2">
								<Plus className="size-4" />
								<span>{t("recipe.emptyAction")}</span>
							</Button>
						</div>
					}
				/>
			) : (
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{recipes?.map((item) => {
						const unmappedCount = item.ingredients.filter(
							(ing) => !ing.productId,
						).length;

						return (
							<Card
								key={item.id}
								className="flex flex-col justify-between gap-4 p-5 transition-all hover:shadow-soft"
							>
								<div className="flex flex-col gap-3">
									<div className="flex items-start justify-between gap-2">
										<h3 className="text-base font-bold text-content-strong leading-snug line-clamp-2">
											{item.title}
										</h3>
										<button
											type="button"
											onClick={() =>
												toggleFavourite.mutate({
													householdId,
													recipeId: item.id,
													isFavourite: !item.isFavourite,
												})
											}
											className="p-1 text-content-subtle hover:text-amber-500 transition-colors"
											aria-label={
												item.isFavourite
													? t("recipe.unfavourite")
													: t("recipe.favourite")
											}
										>
											<Star
												className={`size-4.5 ${
													item.isFavourite
														? "fill-amber-400 text-amber-500"
														: "text-content-subtle"
												}`}
											/>
										</button>
									</div>

									{/* Badges / metadata */}
									<div className="flex flex-wrap items-center gap-2">
										{item.prepMinutes ? (
											<span className="inline-flex items-center gap-1 text-xs text-content-subtle">
												<Clock className="size-3.5" />
												<span>
													{t("recipe.prepMinutes", { count: item.prepMinutes })}
												</span>
											</span>
										) : null}

										{item.servings ? (
											<span className="inline-flex items-center gap-1 text-xs text-content-subtle">
												<Users className="size-3.5" />
												<span>
													{t("recipe.servingsCount", { count: item.servings })}
												</span>
											</span>
										) : null}

										<span className="inline-flex items-center gap-1 text-xs text-content-subtle">
											<UtensilsCrossed className="size-3.5" />
											<span>
												{t("recipe.ingredientCount", {
													count: item.ingredients.length,
												})}
											</span>
										</span>
									</div>

									{/* Ingredient pills preview */}
									<div className="flex flex-wrap gap-1.5 pt-1">
										{item.ingredients.slice(0, 4).map((ing) => (
											<span
												key={ing.id}
												className="inline-block max-w-37.5 truncate px-2 py-0.5 text-[11px] bg-surface-sunken text-content-muted squircle squircle-m18"
											>
												{ing.rawText}
											</span>
										))}
										{item.ingredients.length > 4 ? (
											<span className="px-1.5 py-0.5 text-[10px] text-content-subtle">
												+{item.ingredients.length - 4}
											</span>
										) : null}
									</div>
								</div>

								{/* Card footer */}
								<div className="flex items-center justify-between border-t border-line/50 pt-3 text-xs">
									<div className="flex items-center gap-2">
										<button
											type="button"
											onClick={() => setMappingRecipe(item)}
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
											onClick={() => setMappingRecipe(item)}
										>
											<Sparkles className="size-3" />
											<span>
												{unmappedCount > 0
													? t("recipe.mapAction")
													: t("recipe.change")}
											</span>
										</Button>
									</div>

									<button
										type="button"
										onClick={() => {
											if (window.confirm(t("recipe.deleteConfirm"))) {
												deleteRecipe.mutate({
													householdId,
													recipeId: item.id,
												});
											}
										}}
										className="p-1.5 text-content-subtle hover:text-destructive transition-colors"
										aria-label={t("recipe.delete")}
									>
										<Trash2 className="size-4" />
									</button>
								</div>
							</Card>
						);
					})}
				</div>
			)}

			<RecipeEntryModal
				householdId={householdId}
				open={entryModalOpen}
				onOpenChange={setEntryModalOpen}
			/>

			<RecipeImportModal
				householdId={householdId}
				open={importModalOpen}
				onOpenChange={setImportModalOpen}
				onSuccess={(imported) => setMappingRecipe(imported)}
			/>

			<IngredientMappingModal
				householdId={householdId}
				recipe={mappingRecipe}
				open={Boolean(mappingRecipe)}
				onOpenChange={(open) => {
					if (!open) setMappingRecipe(null);
				}}
			/>
		</div>
	);
}
