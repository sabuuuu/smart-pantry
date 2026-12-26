import { Clock, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
	type ProductKind,
	type ProductSearchResult,
	useProductSearch,
	useStaples,
} from "~/features/products";
import { useDebounced } from "~/shared/hooks/use-debounced";
import { useTranslation } from "~/shared/i18n";
import { Button } from "~/shared/ui/button";
import { ResponsiveModal } from "~/shared/ui/responsive-modal";
import { useAddPantryItem, usePantry } from "../queries/use-pantry";
import { addDays, formatIsoDate } from "../services/expiry-service";
import { PhotoScanSheet } from "./photo-scan-sheet";
import { QuickAddControls } from "./quick-add-controls";
import { QuickAddCustomForm } from "./quick-add-custom-form";
import { QuickAddItemCard } from "./quick-add-item-card";
import { pushRecentProductId, readRecentProductIds } from "./recent-products";
import { ScannerSheet } from "./scanner-sheet";

export type QuickAddSheetProps = {
	householdId: string;
	isOpen: boolean;
	onClose: () => void;
};

export function QuickAddSheet({
	householdId,
	isOpen,
	onClose,
}: QuickAddSheetProps) {
	const { t } = useTranslation();
	const [query, setQuery] = useState("");
	const [selectedKind, setSelectedKind] = useState<ProductKind | undefined>(
		undefined,
	);
	const [showCustomForm, setShowCustomForm] = useState(false);
	const [addedIds, setAddedIds] = useState<Set<string>>(new Set());
	const [isScannerOpen, setIsScannerOpen] = useState(false);
	const [isPhotoScanOpen, setIsPhotoScanOpen] = useState(false);
	const [expiryDays, setExpiryDays] = useState<number | null>(null);
	const [recentIds, setRecentIds] = useState<string[]>([]);

	useEffect(() => {
		if (isOpen) {
			setRecentIds(readRecentProductIds(householdId));
		}
	}, [householdId, isOpen]);

	const addMutation = useAddPantryItem();
	const pantryQuery = usePantry(householdId);

	const isSearching = query.trim().length > 0;
	const debouncedQuery = useDebounced(query);
	const searchQuery = useProductSearch(
		householdId,
		debouncedQuery,
		selectedKind,
	);
	const staplesQuery = useStaples(householdId, selectedKind);

	const results = isSearching
		? (searchQuery.data ?? [])
		: (staplesQuery.data ?? []);

	const recentProducts = useMemo<ProductSearchResult[]>(() => {
		if (isSearching || recentIds.length === 0) return [];
		const catalogById = new Map<string, ProductSearchResult>();
		for (const staple of staplesQuery.data ?? []) {
			catalogById.set(staple.id, staple);
		}
		for (const row of pantryQuery.data ?? []) {
			if (selectedKind && row.productKind !== selectedKind) continue;
			if (!catalogById.has(row.productId)) {
				catalogById.set(row.productId, {
					id: row.productId,
					name: row.productName,
					brand: row.productBrand,
					kind: row.productKind,
					category: row.productCategory,
					isStaple: row.isStaple,
					defaultLocation: row.location,
					defaultUnit: row.unit,
					shelfLifePantry: null,
					shelfLifeFridge: null,
					shelfLifeFreezer: null,
					shelfLifeOpened: null,
					matchedAlias: null,
					score: 0,
					isHouseholdCustom: row.productHouseholdId !== null,
				});
			}
		}
		return recentIds
			.map((id) => catalogById.get(id))
			.filter((p): p is ProductSearchResult => Boolean(p))
			.slice(0, 4);
	}, [
		isSearching,
		recentIds,
		staplesQuery.data,
		pantryQuery.data,
		selectedKind,
	]);

	const isLoading = isSearching
		? searchQuery.isLoading
		: staplesQuery.isLoading;

	const handleAdd = (product: ProductSearchResult) => {
		const expiresAt =
			expiryDays !== null
				? formatIsoDate(addDays(new Date(), expiryDays))
				: undefined;
		addMutation.mutate(
			{
				householdId,
				productId: product.id,
				location: product.defaultLocation ?? undefined,
				expiresAt,
			},
			{
				onSuccess: () => {
					setAddedIds((prev) => new Set(prev).add(product.id));
					setRecentIds(pushRecentProductId(householdId, product.id));
				},
			},
		);
	};

	const handleCustomCreated = (product: ProductSearchResult) => {
		setShowCustomForm(false);
		handleAdd(product);
	};

	return (
		<ResponsiveModal
			open={isOpen}
			onOpenChange={(open) => {
				if (!open) onClose();
			}}
			title={t("pantry.quickAddTitle")}
		>
			<div className="flex flex-col gap-4">
				<QuickAddControls
					query={query}
					onQueryChange={(value) => {
						setQuery(value);
						if (showCustomForm) setShowCustomForm(false);
					}}
					selectedKind={selectedKind}
					onKindChange={setSelectedKind}
					expiryDays={expiryDays}
					onExpiryDaysChange={setExpiryDays}
					onOpenScanner={() => setIsScannerOpen(true)}
					onOpenPhotoScan={() => setIsPhotoScanOpen(true)}
				/>

				{/* Content area: Custom Form OR Results */}
				<div className="flex flex-col gap-2">
					{showCustomForm ? (
						<QuickAddCustomForm
							householdId={householdId}
							initialName={query.trim()}
							onCreated={handleCustomCreated}
							onCancel={() => setShowCustomForm(false)}
						/>
					) : (
						<>
							{recentProducts.length > 0 ? (
								<div className="flex flex-col gap-2 pb-2">
									<span className="flex items-center gap-1.5 text-xs font-medium text-content-muted">
										<Clock className="size-3.5 text-brand" aria-hidden="true" />
										{t("pantry.recentlyAdded")}
									</span>
									{recentProducts.map((product) => (
										<QuickAddItemCard
											key={`recent-${product.id}`}
											product={product}
											onAdd={handleAdd}
											isPending={addMutation.isPending}
											isAdded={addedIds.has(product.id)}
										/>
									))}
								</div>
							) : null}

							<div className="flex items-center justify-between text-xs font-medium text-content-muted py-1">
								<span className="flex items-center gap-1.5">
									{!isSearching ? (
										<Sparkles className="size-3.5 text-brand" />
									) : null}
									{isSearching
										? t("pantry.searchResults")
										: t("pantry.staples")}
								</span>
							</div>

							{isLoading ? (
								<div className="flex flex-col gap-2 py-4">
									<div className="h-12 bg-surface-sunken squircle squircle-m3 animate-pulse" />
									<div className="h-12 bg-surface-sunken squircle squircle-m3 animate-pulse" />
									<div className="h-12 bg-surface-sunken squircle squircle-m3 animate-pulse" />
								</div>
							) : results.length === 0 ? (
								<div className="flex flex-col items-center justify-center gap-3 py-8 text-center">
									{/* An empty box is not a failed search — saying
									    'no products found for ""' reads as a bug. */}
									<p className="text-sm font-medium text-content">
										{isSearching
											? t("pantry.noResults", { query })
											: t("pantry.emptyCatalogTitle")}
									</p>
									{!isSearching ? (
										<p className="text-sm text-content-muted">
											{t("pantry.emptyCatalogBody")}
										</p>
									) : null}
									<Button
										variant="outline"
										size="sm"
										onClick={() => setShowCustomForm(true)}
									>
										{t("pantry.createCustomAction")}
									</Button>
								</div>
							) : (
								<div className="flex flex-col gap-2">
									{results.map((product) => (
										<QuickAddItemCard
											key={product.id}
											product={product}
											onAdd={handleAdd}
											isPending={addMutation.isPending}
											isAdded={addedIds.has(product.id)}
										/>
									))}

									{isSearching ? (
										<div className="pt-2 text-center">
											<Button
												variant="ghost"
												size="sm"
												className="text-xs text-content-muted hover:text-content"
												onClick={() => setShowCustomForm(true)}
											>
												+ {t("pantry.createCustomAction")}
											</Button>
										</div>
									) : null}
								</div>
							)}
						</>
					)}
				</div>
			</div>

			<ScannerSheet
				householdId={householdId}
				isOpen={isScannerOpen}
				onClose={() => setIsScannerOpen(false)}
				onCreatedCustom={handleCustomCreated}
			/>

			<PhotoScanSheet
				householdId={householdId}
				isOpen={isPhotoScanOpen}
				onClose={() => setIsPhotoScanOpen(false)}
			/>
		</ResponsiveModal>
	);
}
