import { Folder, Globe, Plus, UtensilsCrossed } from "lucide-react";
import { useState } from "react";
import {
	AssignRecipeCollectionDialog,
	CollectionChips,
	useCollections,
	useRecipeCollectionMap,
} from "~/features/collections";
import { useTranslation } from "~/shared/i18n";
import { Button } from "~/shared/ui/button";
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
import { RecipeListCard } from "./recipe-list-card";

interface RecipeListProps {
	householdId: string;
}

export function RecipeList({ householdId }: RecipeListProps) {
	const { t } = useTranslation();
	const [entryModalOpen, setEntryModalOpen] = useState(false);
	const [importModalOpen, setImportModalOpen] = useState(false);
	const [selectedFolderId, setSelectedFolderId] = useState<string | undefined>(
		undefined,
	);
	const [mappingRecipe, setMappingRecipe] =
		useState<RecipeWithIngredients | null>(null);
	const [editingRecipe, setEditingRecipe] =
		useState<RecipeWithIngredients | null>(null);
	const [folderRecipe, setFolderRecipe] =
		useState<RecipeWithIngredients | null>(null);

	const { data: recipes, isLoading } = useRecipes(householdId);
	const collectionsQuery = useCollections(householdId);
	const recipeCollectionMapQuery = useRecipeCollectionMap(householdId);
	const toggleFavourite = useToggleFavouriteRecipe();
	const deleteRecipe = useDeleteRecipe();

	const folders = (collectionsQuery.data ?? []).filter((c) => !c.filter);
	const folderNameById = new Map(folders.map((f) => [f.id, f.name]));
	const recipeCollectionMap = recipeCollectionMapQuery.data ?? {};

	const filteredRecipes = selectedFolderId
		? (recipes ?? []).filter((r) =>
				(recipeCollectionMap[r.id] ?? []).includes(selectedFolderId),
			)
		: (recipes ?? []);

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

	const hasAnyRecipes = Boolean(recipes && recipes.length > 0);

	return (
		<div className="flex flex-col gap-6">
			<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
				<div>
					<h2 className="text-xl font-bold text-content-strong">
						{t("recipe.title")}
					</h2>
					<p className="text-xs text-content-subtle">{t("recipe.subtitle")}</p>
				</div>
				<div className="grid grid-cols-2 items-center gap-2 sm:flex">
					<Button
						variant="outline"
						onClick={() => setImportModalOpen(true)}
						className="h-10 gap-1.5 shadow-soft sm:h-8"
						size="sm"
					>
						<Globe className="size-4 shrink-0" />
						<span className="truncate">{t("recipe.importUrl")}</span>
					</Button>
					<Button
						onClick={() => setEntryModalOpen(true)}
						className="h-10 gap-1.5 shadow-soft sm:h-8"
						size="sm"
					>
						<Plus className="size-4 shrink-0" />
						<span className="truncate">{t("recipe.addRecipe")}</span>
					</Button>
				</div>
			</div>

			{hasAnyRecipes && folders.length > 0 ? (
				<CollectionChips
					collections={folders}
					selectedId={selectedFolderId}
					onSelect={setSelectedFolderId}
					ariaLabel={t("recipe.foldersLabel")}
				/>
			) : null}

			{!hasAnyRecipes ? (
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
			) : filteredRecipes.length === 0 ? (
				<EmptyState
					icon={Folder}
					title={t("recipe.emptyFolderTitle")}
					body={t("recipe.emptyFolderBody")}
				/>
			) : (
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{filteredRecipes.map((item) => {
						const folderNames = (recipeCollectionMap[item.id] ?? [])
							.map((id) => folderNameById.get(id))
							.filter((name): name is string => Boolean(name));

						return (
							<RecipeListCard
								key={item.id}
								recipe={item}
								folderNames={folderNames}
								onToggleFavourite={() =>
									toggleFavourite.mutate({
										householdId,
										recipeId: item.id,
										isFavourite: !item.isFavourite,
									})
								}
								onEdit={() => setEditingRecipe(item)}
								onOpenMapping={() => setMappingRecipe(item)}
								onOpenFolders={() => setFolderRecipe(item)}
								onDelete={() => {
									if (window.confirm(t("recipe.deleteConfirm"))) {
										deleteRecipe.mutate({
											householdId,
											recipeId: item.id,
										});
									}
								}}
							/>
						);
					})}
				</div>
			)}

			<RecipeEntryModal
				householdId={householdId}
				open={entryModalOpen || Boolean(editingRecipe)}
				recipe={editingRecipe}
				onOpenChange={(open) => {
					if (!open) {
						setEntryModalOpen(false);
						setEditingRecipe(null);
					}
				}}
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

			{folderRecipe ? (
				<AssignRecipeCollectionDialog
					householdId={householdId}
					recipeId={folderRecipe.id}
					recipeTitle={folderRecipe.title}
					isOpen={true}
					onClose={() => setFolderRecipe(null)}
				/>
			) : null}
		</div>
	);
}
