import { ScanBarcode, Search, Sparkles, X } from "lucide-react";
import { useState } from "react";
import {
	type ProductKind,
	type ProductSearchResult,
	useProductSearch,
	useStaples,
} from "~/features/products";
import { useDebounced } from "~/shared/hooks/use-debounced";
import { useTranslation } from "~/shared/i18n";
import { Button } from "~/shared/ui/button";
import { Input } from "~/shared/ui/input";
import { ResponsiveModal } from "~/shared/ui/responsive-modal";
import { useAddPantryItem } from "../queries/use-pantry";
import { QuickAddCustomForm } from "./quick-add-custom-form";
import { QuickAddItemCard } from "./quick-add-item-card";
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

	const addMutation = useAddPantryItem();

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

	const isLoading = isSearching
		? searchQuery.isLoading
		: staplesQuery.isLoading;

	const handleAdd = (product: ProductSearchResult) => {
		addMutation.mutate(
			{
				householdId,
				productId: product.id,
				location: product.defaultLocation ?? undefined,
			},
			{
				onSuccess: () => {
					setAddedIds((prev) => new Set(prev).add(product.id));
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
				{/* Search & Kind Filters */}
				<div className="flex flex-col gap-3 pt-1">
					<div className="flex items-center gap-2">
						<div className="relative flex-1 flex items-center">
							<Search
								className="absolute left-3.5 size-4 text-content-subtle pointer-events-none"
								aria-hidden="true"
							/>
							<Input
								value={query}
								onChange={(e) => {
									setQuery(e.target.value);
									if (showCustomForm) setShowCustomForm(false);
								}}
								placeholder={t("pantry.searchPlaceholder")}
								className="pl-10 pr-9 h-11 text-sm bg-surface-raised"
								autoFocus
							/>
							{query ? (
								<Button
									variant="ghost"
									size="sm"
									className="absolute right-1.5 h-7 w-7 p-0"
									onClick={() => setQuery("")}
								>
									<X className="size-3.5" aria-hidden="true" />
								</Button>
							) : null}
						</div>
						<Button
							variant="outline"
							size="icon"
							className="size-11 shrink-0 bg-surface-raised border-line text-content hover:text-content-strong"
							onClick={() => setIsScannerOpen(true)}
							aria-label={t("pantry.scanBarcode")}
						>
							<ScanBarcode className="size-5" />
						</Button>
					</div>

					{/* Category chips */}
					<div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
						<Button
							variant={selectedKind === undefined ? "default" : "outline"}
							size="sm"
							className="h-7 text-xs px-2.5 rounded-full"
							onClick={() => setSelectedKind(undefined)}
						>
							{t("pantry.filterAll")}
						</Button>
						<Button
							variant={selectedKind === "food" ? "default" : "outline"}
							size="sm"
							className="h-7 text-xs px-2.5 rounded-full"
							onClick={() => setSelectedKind("food")}
						>
							{t("pantry.filterFood")}
						</Button>
						<Button
							variant={selectedKind === "cleaning" ? "default" : "outline"}
							size="sm"
							className="h-7 text-xs px-2.5 rounded-full"
							onClick={() => setSelectedKind("cleaning")}
						>
							{t("pantry.filterCleaning")}
						</Button>
						<Button
							variant={selectedKind === "hygiene" ? "default" : "outline"}
							size="sm"
							className="h-7 text-xs px-2.5 rounded-full"
							onClick={() => setSelectedKind("hygiene")}
						>
							{t("pantry.filterHygiene")}
						</Button>
					</div>
				</div>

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
		</ResponsiveModal>
	);
}
