import { Search, Sparkles, X } from "lucide-react";
import { useEffect, useState } from "react";
import {
	type ProductKind,
	type ProductSearchResult,
	useProductSearch,
	useStaples,
} from "~/features/products";
import { useTranslation } from "~/shared/i18n";
import { Button } from "~/shared/ui/button";
import { Input } from "~/shared/ui/input";
import { useAddPantryItem } from "../queries/use-pantry";
import { QuickAddCustomForm } from "./quick-add-custom-form";
import { QuickAddItemCard } from "./quick-add-item-card";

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

	const addMutation = useAddPantryItem();

	const isSearching = query.trim().length > 0;
	const searchQuery = useProductSearch(householdId, query, selectedKind);
	const staplesQuery = useStaples(householdId, selectedKind);

	const results = isSearching
		? (searchQuery.data ?? [])
		: (staplesQuery.data ?? []);

	const isLoading = isSearching
		? searchQuery.isLoading
		: staplesQuery.isLoading;

	// Close on Escape key
	useEffect(() => {
		if (!isOpen) return;
		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape") {
				onClose();
			}
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [isOpen, onClose]);

	if (!isOpen) return null;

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
		<div className="fixed inset-0 z-50 flex items-end sm:items-center sm:justify-center">
			{/* Backdrop */}
			<div
				className="fixed inset-0 bg-backdrop backdrop-blur-xs transition-opacity"
				onClick={onClose}
				aria-hidden="true"
			/>

			{/* Sheet Container */}
			<div
				role="dialog"
				aria-modal="true"
				aria-label={t("pantry.quickAddTitle")}
				className="relative z-10 w-full sm:max-w-lg bg-surface squircle-t-2xl sm:squircle-2xl border-t sm:border border-line/40 shadow-2xl flex flex-col max-h-[85vh] overflow-hidden"
			>
				{/* Header */}
				<div className="flex items-center justify-between px-4 pt-3.5 pb-2 border-b border-line/20">
					<div className="flex items-center gap-2">
						<span className="font-bold text-content-strong text-base">
							{t("pantry.quickAddTitle")}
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

				{/* Search & Kind Filters */}
				<div className="p-4 pb-2 flex flex-col gap-3">
					<div className="relative flex items-center">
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
				<div className="flex-1 overflow-y-auto p-4 pt-1 flex flex-col gap-2">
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
									<p className="text-sm text-content-muted">
										{t("pantry.noResults", { query })}
									</p>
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
		</div>
	);
}
