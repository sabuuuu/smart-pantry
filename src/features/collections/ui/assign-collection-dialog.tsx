import { Check, X } from "lucide-react";
import { useEffect } from "react";
import { useTranslation } from "~/shared/i18n";
import { Button } from "~/shared/ui/button";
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

	useEffect(() => {
		if (!isOpen) return;
		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape") onClose();
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [isOpen, onClose]);

	if (!isOpen) return null;

	const allCollections = allCollectionsQuery.data ?? [];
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
		<div className="fixed inset-0 z-50 flex items-center justify-center p-4">
			<div
				className="fixed inset-0 bg-backdrop backdrop-blur-xs transition-opacity"
				onClick={onClose}
				aria-hidden="true"
			/>

			<div
				role="dialog"
				aria-modal="true"
				aria-label={t("pantry.assignCollectionTitle")}
				className="relative z-10 w-full max-w-md bg-surface squircle squircle-m3 border border-line/40 shadow-2xl p-5 flex flex-col gap-4 max-h-[85vh] overflow-hidden"
			>
				<div className="flex items-center justify-between pb-2 border-b border-line/20">
					<div className="flex flex-col min-w-0">
						<h2 className="font-bold text-content-strong text-base">
							{t("pantry.assignCollectionTitle")}
						</h2>
						<span className="text-xs text-content-muted truncate">
							{productName}
						</span>
					</div>
					<Button
						variant="ghost"
						size="sm"
						className="h-8 w-8 p-0"
						onClick={onClose}
						aria-label={t("pantry.close")}
					>
						<X className="size-4" aria-hidden="true" />
					</Button>
				</div>

				<div className="flex-1 overflow-y-auto flex flex-col gap-2 py-1">
					{allCollections.map((c) => {
						const isAssigned = assignedIds.has(c.id);

						return (
							<button
								key={c.id}
								type="button"
								disabled={isPending}
								onClick={() => handleToggle(c.id)}
								className={`flex items-center justify-between gap-3 p-3 rounded-lg border transition-all text-left ${
									isAssigned
										? "bg-brand-soft/40 border-brand text-content-strong"
										: "bg-surface-raised border-line/30 text-content hover:border-line/60"
								}`}
							>
								<span className="text-sm font-medium">{c.name}</span>
								<div
									className={`size-5 rounded flex items-center justify-center border transition-colors ${
										isAssigned
											? "bg-brand border-brand text-white"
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
		</div>
	);
}
