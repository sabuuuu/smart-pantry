import { Check, Share2 } from "lucide-react";
import { useTranslation } from "~/shared/i18n";
import { Button } from "~/shared/ui/button";
import { ResponsiveModal } from "~/shared/ui/responsive-modal";
import {
	useProductShares,
	useToggleProductShare,
} from "../queries/use-product-shares";

export type ShareProductDialogProps = {
	householdId: string;
	productId: string;
	productName: string;
	otherHouseholds: Array<{ id: string; name: string }>;
	isOpen: boolean;
	onClose: () => void;
};

export function ShareProductDialog({
	householdId,
	productId,
	productName,
	otherHouseholds,
	isOpen,
	onClose,
}: ShareProductDialogProps) {
	const { t } = useTranslation();
	const sharesQuery = useProductShares(householdId, productId);
	const toggleShare = useToggleProductShare();
	const sharedIds = new Set(sharesQuery.data ?? []);

	return (
		<ResponsiveModal
			open={isOpen}
			onOpenChange={(open) => {
				if (!open) onClose();
			}}
			title={t("pantry.shareProductTitle")}
			description={productName}
		>
			<div className="flex flex-col gap-4">
				<p className="text-xs text-content-muted">
					{t("pantry.shareProductHint")}
				</p>

				{otherHouseholds.length === 0 ? (
					<p className="py-4 text-center text-sm text-content-muted">
						{t("pantry.shareNoOtherHouseholds")}
					</p>
				) : (
					<div className="flex flex-col gap-2">
						{otherHouseholds.map((hh) => {
							const isShared = sharedIds.has(hh.id);
							return (
								<button
									key={hh.id}
									type="button"
									disabled={toggleShare.isPending || sharesQuery.isLoading}
									onClick={() =>
										toggleShare.mutate({
											householdId,
											productId,
											targetHouseholdId: hh.id,
											shared: !isShared,
										})
									}
									className={`flex items-center justify-between gap-3 p-3 squircle squircle-m18 border transition-all text-left ${
										isShared
											? "bg-brand-muted border-brand text-content-strong"
											: "bg-surface border-line/30 text-content hover:border-line/60"
									}`}
								>
									<span className="flex items-center gap-2 text-sm font-medium">
										<Share2 className="size-4 text-brand" aria-hidden="true" />
										{hh.name}
									</span>
									<div
										className={`size-5 rounded-pill flex items-center justify-center border transition-colors ${
											isShared
												? "bg-brand border-brand text-brand-content"
												: "border-line"
										}`}
									>
										{isShared ? <Check className="size-3.5" /> : null}
									</div>
								</button>
							);
						})}
					</div>
				)}

				<div className="flex justify-end pt-2 border-t border-line/20">
					<Button size="sm" onClick={onClose}>
						{t("pantry.close")}
					</Button>
				</div>
			</div>
		</ResponsiveModal>
	);
}
