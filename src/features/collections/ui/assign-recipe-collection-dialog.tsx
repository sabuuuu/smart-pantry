import { Check } from "lucide-react";
import { useTranslation } from "~/shared/i18n";
import { Button } from "~/shared/ui/button";
import { ResponsiveModal } from "~/shared/ui/responsive-modal";
import {
	useAssignRecipeToCollection,
	useRecipeCollections,
	useRemoveRecipeFromCollection,
} from "../queries/use-collection-recipes";
import { useCollections } from "../queries/use-collections";

export type AssignRecipeCollectionDialogProps = {
	householdId: string;
	recipeId: string;
	recipeTitle: string;
	isOpen: boolean;
	onClose: () => void;
};

export function AssignRecipeCollectionDialog({
	householdId,
	recipeId,
	recipeTitle,
	isOpen,
	onClose,
}: AssignRecipeCollectionDialogProps) {
	const { t } = useTranslation();
	const allCollectionsQuery = useCollections(householdId);
	const recipeCollectionsQuery = useRecipeCollections(householdId, recipeId);

	const assignMutation = useAssignRecipeToCollection();
	const removeMutation = useRemoveRecipeFromCollection();

	const folders = (allCollectionsQuery.data ?? []).filter((c) => !c.filter);
	const assignedIds = new Set(
		(recipeCollectionsQuery.data ?? []).map((c) => c.id),
	);

	const handleToggle = (collectionId: string) => {
		if (assignedIds.has(collectionId)) {
			removeMutation.mutate({ householdId, collectionId, recipeId });
		} else {
			assignMutation.mutate({ householdId, collectionId, recipeId });
		}
	};

	const isPending = assignMutation.isPending || removeMutation.isPending;

	return (
		<ResponsiveModal
			open={isOpen}
			onOpenChange={(open) => {
				if (!open) onClose();
			}}
			title={t("recipe.assignFoldersTitle")}
			description={recipeTitle}
		>
			<div className="flex flex-col gap-4">
				{folders.length === 0 ? (
					<p className="py-4 text-center text-sm text-content-muted">
						{t("pantry.smartFilterEmpty")}
					</p>
				) : (
					<div className="flex flex-col gap-2 py-1">
						{folders.map((c) => {
							const isAssigned = assignedIds.has(c.id);
							return (
								<button
									key={c.id}
									type="button"
									disabled={isPending}
									onClick={() => handleToggle(c.id)}
									className={`flex items-center justify-between gap-3 p-3 squircle squircle-m18 border transition-all text-left ${
										isAssigned
											? "bg-brand-muted border-brand text-content-strong"
											: "bg-surface border-line/30 text-content hover:border-line/60"
									}`}
								>
									<span className="text-sm font-medium">{c.name}</span>
									<div
										className={`size-5 rounded-pill flex items-center justify-center border transition-colors ${
											isAssigned
												? "bg-brand border-brand text-brand-content"
												: "border-line"
										}`}
									>
										{isAssigned ? <Check className="size-3.5" /> : null}
									</div>
								</button>
							);
						})}
					</div>
				)}

				<div className="pt-2 border-t border-line/20 flex justify-end">
					<Button size="sm" onClick={onClose}>
						{t("pantry.close")}
					</Button>
				</div>
			</div>
		</ResponsiveModal>
	);
}
