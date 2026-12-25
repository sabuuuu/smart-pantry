import {
	ClockAlert,
	Package,
	Plus,
	ScanBarcode,
	SlidersHorizontal,
} from "lucide-react";
import { useState } from "react";
import type { StockStatus } from "~/db/schema/pantry.ts";
import {
	AssignCollectionDialog,
	CollectionChips,
	ManageCollectionsDialog,
	useCollections,
} from "~/features/collections";
import { ShareProductDialog } from "~/features/products";
import { useTranslation } from "~/shared/i18n";
import { Button } from "~/shared/ui/button";
import { EmptyState } from "~/shared/ui/empty-state";
import { useExpiringPantry } from "../queries/use-expiring-pantry";
import {
	useClosePantryItem,
	useOpenPantryItem,
	usePantry,
	useSetPantryItemStatus,
} from "../queries/use-pantry";
import type { PantryItemDetail } from "../types";
import { ProductRow } from "./product-row";
import { QuantityModal } from "./quantity-modal";
import { QuickAddSheet } from "./quick-add-sheet";
import { ScannerSheet } from "./scanner-sheet";

export type PantryListProps = {
	householdId: string;
	households?: Array<{ id: string; name: string }>;
	onNavigateToConsume?: () => void;
	className?: string;
};

export function PantryList({
	householdId,
	households = [],
	onNavigateToConsume,
	className,
}: PantryListProps) {
	const { t } = useTranslation();
	const [selectedCollectionId, setSelectedCollectionId] = useState<
		string | undefined
	>(undefined);
	const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
	const [isScannerOpen, setIsScannerOpen] = useState(false);
	const [isManageCollectionsOpen, setIsManageCollectionsOpen] = useState(false);
	const [assigningProduct, setAssigningProduct] = useState<{
		id: string;
		name: string;
	} | null>(null);
	const [editingQuantityItem, setEditingQuantityItem] =
		useState<PantryItemDetail | null>(null);
	const [sharingProduct, setSharingProduct] = useState<{
		id: string;
		name: string;
	} | null>(null);
	const otherHouseholds = households.filter((h) => h.id !== householdId);

	const collectionsQuery = useCollections(householdId);
	const pantryQuery = usePantry(householdId, selectedCollectionId);
	const expiringQuery = useExpiringPantry(householdId, 3);
	const setStatusMutation = useSetPantryItemStatus();
	const openItemMutation = useOpenPantryItem();
	const closeItemMutation = useClosePantryItem();

	const collections = collectionsQuery.data ?? [];
	const items = pantryQuery.data ?? [];
	const urgentCount = expiringQuery.data?.length ?? 0;

	const handleSetStatus = (itemId: string, status: StockStatus) => {
		setStatusMutation.mutate({
			householdId,
			itemId,
			status,
		});
	};

	const handleSetOpened = (itemId: string, opened: boolean) => {
		const mutation = opened ? openItemMutation : closeItemMutation;
		mutation.mutate({ householdId, itemId });
	};

	return (
		<div className={`flex flex-col gap-4 ${className ?? ""}`}>
			{/* Action & Filter Bar */}
			<div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
				{collections.length > 0 ? (
					<div className="-mx-3.5 flex min-w-0 flex-1 items-center gap-1.5 px-3.5 sm:mx-0 sm:px-0">
						<CollectionChips
							collections={collections}
							selectedId={selectedCollectionId}
							onSelect={setSelectedCollectionId}
							className="min-w-0 flex-1"
						/>
						<Button
							variant="ghost"
							size="icon"
							className="hidden size-9 shrink-0 text-content-muted hover:text-content sm:inline-flex"
							onClick={() => setIsManageCollectionsOpen(true)}
							aria-label={t("pantry.manageCollections")}
						>
							<SlidersHorizontal className="size-4" />
						</Button>
					</div>
				) : (
					<Button
						variant="ghost"
						size="icon"
						className="hidden size-9 shrink-0 text-content-muted hover:text-content sm:inline-flex"
						onClick={() => setIsManageCollectionsOpen(true)}
						aria-label={t("pantry.manageCollections")}
					>
						<SlidersHorizontal className="size-4" />
					</Button>
				)}

				<div className="flex shrink-0 items-center gap-2 sm:gap-1.5">
					<Button
						size="sm"
						className="h-11 flex-1 gap-1.5 px-4 sm:h-9 sm:flex-none sm:px-3"
						onClick={() => setIsQuickAddOpen(true)}
					>
						<Plus className="size-4" aria-hidden="true" />
						<span className="text-sm font-semibold sm:text-xs">
							{t("pantry.quickAdd")}
						</span>
					</Button>
					<Button
						variant="outline"
						size="icon"
						className="h-11 w-11 shrink-0 sm:h-9 sm:w-9"
						onClick={() => setIsScannerOpen(true)}
						aria-label={t("pantry.scanBarcode")}
					>
						<ScanBarcode className="size-4.5 sm:size-4" />
					</Button>
					<Button
						variant="outline"
						size="icon"
						className="h-11 w-11 shrink-0 sm:hidden"
						onClick={() => setIsManageCollectionsOpen(true)}
						aria-label={t("pantry.manageCollections")}
					>
						<SlidersHorizontal className="size-4.5" />
					</Button>
				</div>
			</div>

			{/* Urgent Expiry Nudge Banner */}
			{urgentCount > 0 ? (
				<div className="flex items-center justify-between gap-3 p-3 squircle squircle-m18 bg-status-low-soft text-status-low border border-status-low/20">
					<div className="flex items-center gap-2 min-w-0">
						<ClockAlert className="size-4 shrink-0" aria-hidden="true" />
						<span className="text-xs font-semibold truncate">
							{t("pantry.expiringBanner", { count: String(urgentCount) })}
						</span>
					</div>
					{onNavigateToConsume ? (
						<Button
							variant="ghost"
							size="sm"
							className="h-7 px-2.5 text-xs font-bold shrink-0 hover:bg-status-low/10"
							onClick={onNavigateToConsume}
						>
							{t("pantry.viewConsumeSoon")}
						</Button>
					) : null}
				</div>
			) : null}

			{/* Pantry Items List */}
			{pantryQuery.isLoading ? (
				<div className="flex flex-col gap-3 py-4">
					<div className="h-16 squircle squircle-m3 bg-surface-sunken animate-pulse" />
					<div className="h-16 squircle squircle-m3 bg-surface-sunken animate-pulse" />
					<div className="h-16 squircle squircle-m3 bg-surface-sunken animate-pulse" />
				</div>
			) : items.length === 0 ? (
				<EmptyState
					icon={Package}
					title={
						selectedCollectionId
							? t("pantry.emptyCollectionTitle")
							: t("pantry.emptyTitle")
					}
					body={
						selectedCollectionId
							? t("pantry.emptyCollectionBody")
							: t("pantry.emptyBody")
					}
					action={
						<Button onClick={() => setIsQuickAddOpen(true)} className="gap-2">
							<Plus className="size-4" aria-hidden="true" />
							{t("pantry.quickAdd")}
						</Button>
					}
				/>
			) : (
				<div className="flex flex-col gap-2.5">
					{items.map((item) => (
						<ProductRow
							key={item.id}
							item={item}
							onSetStatus={handleSetStatus}
							onSetOpened={handleSetOpened}
							onManageCollections={(productId, productName) =>
								setAssigningProduct({ id: productId, name: productName })
							}
							onEditQuantity={(target) => setEditingQuantityItem(target)}
							onShareProduct={
								otherHouseholds.length > 0
									? (productId, productName) =>
											setSharingProduct({ id: productId, name: productName })
									: undefined
							}
							isPending={
								setStatusMutation.isPending ||
								openItemMutation.isPending ||
								closeItemMutation.isPending
							}
						/>
					))}
				</div>
			)}

			<QuickAddSheet
				householdId={householdId}
				isOpen={isQuickAddOpen}
				onClose={() => setIsQuickAddOpen(false)}
			/>

			<ScannerSheet
				householdId={householdId}
				isOpen={isScannerOpen}
				onClose={() => setIsScannerOpen(false)}
			/>

			<ManageCollectionsDialog
				householdId={householdId}
				isOpen={isManageCollectionsOpen}
				onClose={() => setIsManageCollectionsOpen(false)}
			/>

			{assigningProduct ? (
				<AssignCollectionDialog
					householdId={householdId}
					productId={assigningProduct.id}
					productName={assigningProduct.name}
					isOpen={true}
					onClose={() => setAssigningProduct(null)}
				/>
			) : null}

			{editingQuantityItem ? (
				<QuantityModal
					householdId={householdId}
					item={editingQuantityItem}
					isOpen={true}
					onClose={() => setEditingQuantityItem(null)}
				/>
			) : null}

			{sharingProduct ? (
				<ShareProductDialog
					householdId={householdId}
					productId={sharingProduct.id}
					productName={sharingProduct.name}
					otherHouseholds={otherHouseholds}
					isOpen={true}
					onClose={() => setSharingProduct(null)}
				/>
			) : null}
		</div>
	);
}
