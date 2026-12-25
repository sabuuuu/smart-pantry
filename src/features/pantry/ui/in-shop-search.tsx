import { Search, ShoppingBag, X } from "lucide-react";
import { useState } from "react";
import type { StockStatus } from "~/db/schema/pantry.ts";
import type { ProductKind } from "~/db/schema/products.ts";
import { useDebounced } from "~/shared/hooks/use-debounced";
import { useTranslation } from "~/shared/i18n";
import { Button } from "~/shared/ui/button";
import { Input } from "~/shared/ui/input";
import {
	useAddPantryItem,
	useInShopSearch,
	useSetPantryItemStatus,
} from "../queries/use-pantry";
import type { InShopItem } from "../types";
import { InShopItemCard } from "./in-shop-item-card";

export type InShopSearchProps = {
	householdId: string;
	className?: string;
};

export function InShopSearch({ householdId, className }: InShopSearchProps) {
	const { t } = useTranslation();
	const [query, setQuery] = useState("");
	const [selectedKind, setSelectedKind] = useState<ProductKind | undefined>(
		undefined,
	);
	const [recentBoughtIds, setRecentBoughtIds] = useState<Set<string>>(
		new Set(),
	);

	// Debounced: the raw value drives the input, the settled one drives the
	// trigram scan. Typing "tomates" used to issue seven searches.
	const debouncedQuery = useDebounced(query);
	const search = useInShopSearch(householdId, debouncedQuery, selectedKind);
	const addMutation = useAddPantryItem();
	const setStatusMutation = useSetPantryItemStatus();

	const items = search.data ?? [];

	const handleBuy = (item: InShopItem) => {
		addMutation.mutate(
			{
				householdId,
				productId: item.productId,
				location: item.pantryLocation ?? item.defaultLocation ?? undefined,
				status: "in_stock",
			},
			{
				onSuccess: () => {
					setRecentBoughtIds((prev) => new Set(prev).add(item.productId));
				},
			},
		);
	};

	const handleSetStatus = (itemId: string, status: StockStatus) => {
		setStatusMutation.mutate({
			householdId,
			itemId,
			status,
		});
	};

	return (
		<div className={`flex flex-col gap-4 ${className ?? ""}`}>
			{/* Sticky Header with Search */}
			<div className="flex flex-col gap-2.5">
				<div className="relative flex items-center">
					<Search
						className="absolute left-3.5 size-4 text-content-subtle pointer-events-none"
						aria-hidden="true"
					/>
					<Input
						value={query}
						onChange={(e) => setQuery(e.target.value)}
						placeholder={t("pantry.shopSearchPlaceholder")}
						className="pl-10 pr-9 h-12 text-base bg-surface-raised shadow-xs"
						autoFocus
					/>
					{query ? (
						<Button
							variant="ghost"
							size="sm"
							className="absolute right-1.5 h-8 w-8 p-0"
							onClick={() => setQuery("")}
						>
							<X className="size-4" aria-hidden="true" />
						</Button>
					) : null}
				</div>

				{/* Kind filter pills */}
				<div className="-mx-3.5 flex items-center gap-1.5 overflow-x-auto px-3.5 pb-1 no-scrollbar sm:mx-0 sm:px-0">
					<Button
						variant={selectedKind === undefined ? "default" : "outline"}
						size="sm"
						className="h-9 shrink-0 rounded-full px-3 text-xs sm:h-7 sm:px-2.5"
						onClick={() => setSelectedKind(undefined)}
					>
						{t("pantry.filterAll")}
					</Button>
					<Button
						variant={selectedKind === "food" ? "default" : "outline"}
						size="sm"
						className="h-9 shrink-0 rounded-full px-3 text-xs sm:h-7 sm:px-2.5"
						onClick={() => setSelectedKind("food")}
					>
						{t("pantry.filterFood")}
					</Button>
					<Button
						variant={selectedKind === "cleaning" ? "default" : "outline"}
						size="sm"
						className="h-9 shrink-0 rounded-full px-3 text-xs sm:h-7 sm:px-2.5"
						onClick={() => setSelectedKind("cleaning")}
					>
						{t("pantry.filterCleaning")}
					</Button>
					<Button
						variant={selectedKind === "hygiene" ? "default" : "outline"}
						size="sm"
						className="h-9 shrink-0 rounded-full px-3 text-xs sm:h-7 sm:px-2.5"
						onClick={() => setSelectedKind("hygiene")}
					>
						{t("pantry.filterHygiene")}
					</Button>
				</div>
			</div>

			{/* Results List */}
			{search.isLoading ? (
				<div className="flex flex-col gap-2.5 py-4">
					<div className="h-20 squircle squircle-m3 bg-surface-sunken animate-pulse" />
					<div className="h-20 squircle squircle-m3 bg-surface-sunken animate-pulse" />
					<div className="h-20 squircle squircle-m3 bg-surface-sunken animate-pulse" />
				</div>
			) : items.length === 0 ? (
				<div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
					<ShoppingBag className="size-10 text-content-subtle" />
					{/* With an empty box this screen is waiting for input, not
					    reporting a miss. */}
					<p className="text-sm font-medium text-content-muted">
						{query.trim()
							? t("pantry.noResults", { query })
							: t("pantry.searchPrompt")}
					</p>
				</div>
			) : (
				<div className="flex flex-col gap-2.5">
					{items.map((item) => (
						<InShopItemCard
							key={item.productId}
							item={item}
							isBoughtJustNow={recentBoughtIds.has(item.productId)}
							onBuy={handleBuy}
							onSetStatus={handleSetStatus}
							isPending={addMutation.isPending || setStatusMutation.isPending}
						/>
					))}
				</div>
			)}
		</div>
	);
}
