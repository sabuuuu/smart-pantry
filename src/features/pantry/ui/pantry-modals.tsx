import {
	AssignCollectionDialog,
	ManageCollectionsDialog,
} from "~/features/collections";
import { ShareProductDialog } from "~/features/products";
import type { PantryItemDetail } from "../types";
import { ItemDetailsModal } from "./item-details-modal";
import { QuickAddSheet } from "./quick-add-sheet";
import { ScannerSheet } from "./scanner-sheet";

export type PantryModalsProps = {
	householdId: string;
	otherHouseholds: Array<{ id: string; name: string }>;
	isQuickAddOpen: boolean;
	onCloseQuickAdd: () => void;
	isScannerOpen: boolean;
	onCloseScanner: () => void;
	isManageCollectionsOpen: boolean;
	onCloseManageCollections: () => void;
	assigningProduct: { id: string; name: string } | null;
	onCloseAssigningProduct: () => void;
	editingItem: PantryItemDetail | null;
	onCloseEditingItem: () => void;
	sharingProduct: { id: string; name: string } | null;
	onCloseSharingProduct: () => void;
};

export function PantryModals({
	householdId,
	otherHouseholds,
	isQuickAddOpen,
	onCloseQuickAdd,
	isScannerOpen,
	onCloseScanner,
	isManageCollectionsOpen,
	onCloseManageCollections,
	assigningProduct,
	onCloseAssigningProduct,
	editingItem,
	onCloseEditingItem,
	sharingProduct,
	onCloseSharingProduct,
}: PantryModalsProps) {
	return (
		<>
			<QuickAddSheet
				householdId={householdId}
				isOpen={isQuickAddOpen}
				onClose={onCloseQuickAdd}
			/>

			<ScannerSheet
				householdId={householdId}
				isOpen={isScannerOpen}
				onClose={onCloseScanner}
			/>

			<ManageCollectionsDialog
				householdId={householdId}
				isOpen={isManageCollectionsOpen}
				onClose={onCloseManageCollections}
			/>

			{assigningProduct ? (
				<AssignCollectionDialog
					householdId={householdId}
					productId={assigningProduct.id}
					productName={assigningProduct.name}
					isOpen={true}
					onClose={onCloseAssigningProduct}
				/>
			) : null}

			{editingItem ? (
				<ItemDetailsModal
					householdId={householdId}
					item={editingItem}
					isOpen={true}
					onClose={onCloseEditingItem}
				/>
			) : null}

			{sharingProduct ? (
				<ShareProductDialog
					householdId={householdId}
					productId={sharingProduct.id}
					productName={sharingProduct.name}
					otherHouseholds={otherHouseholds}
					isOpen={true}
					onClose={onCloseSharingProduct}
				/>
			) : null}
		</>
	);
}
