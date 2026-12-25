import { Check, Plus } from "lucide-react";
import type { StockStatus } from "~/db/schema/pantry.ts";
import { useTranslation } from "~/shared/i18n";
import { Badge } from "~/shared/ui/badge";
import { Button } from "~/shared/ui/button";
import { StatusBadge } from "~/shared/ui/status-badge";
import type { InShopItem, StorageLocation } from "../types";

const LOCATION_KEYS = {
	pantry: "pantry.locationPantry",
	fridge: "pantry.locationFridge",
	freezer: "pantry.locationFreezer",
	counter: "pantry.locationCounter",
} as const satisfies Record<StorageLocation, string>;

export type InShopItemCardProps = {
	item: InShopItem;
	isBoughtJustNow: boolean;
	onBuy: (item: InShopItem) => void;
	onSetStatus: (itemId: string, status: StockStatus) => void;
	isPending: boolean;
};

export function InShopItemCard({
	item,
	isBoughtJustNow,
	onBuy,
	onSetStatus,
	isPending,
}: InShopItemCardProps) {
	const { t } = useTranslation();

	return (
		<div className="flex flex-col gap-2 p-3.5 bg-surface-raised squircle squircle-m3 border border-line/30">
			<div className="flex items-start justify-between gap-3">
				<div className="flex flex-col gap-0.5 min-w-0">
					<div className="flex items-center gap-1.5">
						<span className="font-semibold text-content-strong text-base truncate">
							{item.productName}
						</span>
						{item.isStaple ? (
							<Badge tone="brand" className="text-[10px] py-0 px-1.5 h-4">
								★
							</Badge>
						) : null}
					</div>

					<div className="flex items-center gap-1.5 text-xs text-content-muted">
						{item.productBrand ? (
							<span className="font-medium text-content">
								{item.productBrand}
							</span>
						) : null}
						{item.pantryLocation ? (
							<>
								<span>•</span>
								<span>{t(LOCATION_KEYS[item.pantryLocation])}</span>
							</>
						) : null}
						{item.pantryQuantity ? (
							<>
								<span>•</span>
								<span>
									{item.pantryQuantity} {item.pantryUnit ?? ""}
								</span>
							</>
						) : null}
					</div>
				</div>

				<div className="shrink-0 flex items-center gap-1.5">
					{item.pantryStatus === "none" ? (
						<Badge tone="unknown">{t("pantry.notInPantry")}</Badge>
					) : (
						<StatusBadge
							status={
								item.isExpired
									? "expired"
									: item.pantryStatus === "in_stock"
										? "in_stock"
										: item.pantryStatus
							}
						/>
					)}
				</div>
			</div>

			{/* Expiry & In-Shop 1-Tap Action Row */}
			<div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-line/20 text-xs">
				<div className="min-w-0">
					{item.expiresAt && item.daysUntilExpiry !== null ? (
						<span
							className={
								item.isExpired
									? "text-status-out font-medium"
									: item.daysUntilExpiry <= 3
										? "text-status-low font-medium"
										: "text-content-muted"
							}
						>
							{item.isExpired
								? t("pantry.expiredAgo", {
										days: String(Math.abs(item.daysUntilExpiry)),
									})
								: t("pantry.expiresIn", {
										days: String(item.daysUntilExpiry),
									})}
						</span>
					) : (
						<span className="hidden text-content-subtle text-xs sm:inline">
							{t("pantry.shopHint")}
						</span>
					)}
				</div>

				<div className="ml-auto flex items-center gap-1.5">
					{item.pantryStatus === "in_stock" && item.pantryItemId ? (
						<>
							<Button
								variant="outline"
								size="sm"
								className="h-9 px-3 text-xs text-status-low sm:h-7 sm:px-2"
								disabled={isPending}
								onClick={() => onSetStatus(item.pantryItemId as string, "low")}
							>
								{t("pantry.markLow")}
							</Button>
							<Button
								variant="outline"
								size="sm"
								className="h-9 px-3 text-xs text-status-out sm:h-7 sm:px-2"
								disabled={isPending}
								onClick={() => onSetStatus(item.pantryItemId as string, "out")}
							>
								{t("pantry.markOut")}
							</Button>
						</>
					) : (
						<Button
							size="sm"
							variant={isBoughtJustNow ? "secondary" : "default"}
							disabled={isPending}
							className="h-9 gap-1 px-3 text-xs sm:h-7 sm:px-2.5"
							onClick={() => onBuy(item)}
						>
							{isBoughtJustNow ? (
								<>
									<Check
										className="size-3 text-status-have"
										aria-hidden="true"
									/>
									<span>{t("pantry.boughtFeedback")}</span>
								</>
							) : (
								<>
									<Plus className="size-3" aria-hidden="true" />
									<span>{t("pantry.markBought")}</span>
								</>
							)}
						</Button>
					)}
				</div>
			</div>
		</div>
	);
}
