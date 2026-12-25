import { Check } from "lucide-react";
import { useTranslation } from "~/shared/i18n";
import { Button } from "~/shared/ui/button";
import { ResponsiveModal } from "~/shared/ui/responsive-modal";
import {
	useAssignProductToCollection,
	useCollections,
	useProductCollections,
	useRemoveProductFromCollection,
} from "../queries/use-collections";

export type AssignCollectionDialogProps = {
	householdId: string;
	productId: string;
	productName: string;
	isOpen: boolean;
	onClose: () => void;
};

export function AssignCollectionDialog({
	householdId,
	productId,
	productName,
	isOpen,
	onClose,
}: AssignCollectionDialogProps) {
	const { t } = useTranslation();
	const allCollectionsQuery = useCollections(householdId);
	const productCollectionsQuery = useProductCollections(householdId, productId);

	const assignMutation = useAssignProductToCollection();
	const removeMutation = useRemoveProductFromCollection();

	const allCollections = (allCollectionsQuery.data ?? []).filter(
		(c) => !c.filter,
	);
	const productCollections = productCollectionsQuery.data ?? [];
	const assignedIds = new Set(productCollections.map((c) => c.id));

	const handleToggle = (collectionId: string) => {
		if (assignedIds.has(collectionId)) {
			removeMutation.mutate({ householdId, collectionId, productId });
		} else {
			assignMutation.mutate({ householdId, collectionId, productId });
		}
	};

	const isPending = assignMutation.isPending || removeMutation.isPending;

	return (
		<ResponsiveModal
			open={isOpen}
			onOpenChange={(open) => {
				if (!open) onClose();
			}}
			title={t("pantry.assignCollectionTitle")}
			description={productName}
		>
			<div className="flex flex-col gap-4">
				<div className="flex flex-col gap-2 py-1">
					{allCollections.map((c) => {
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

				<div className="pt-2 border-t border-line/20 flex justify-end">
					<Button size="sm" onClick={onClose}>
						{t("pantry.close")}
					</Button>
				</div>
			</div>
		</ResponsiveModal>
	);
}
