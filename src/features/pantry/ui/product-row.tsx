import { AlertTriangle, Check, PackageOpen, Tag, X } from "lucide-react";
import { type TouchEvent, useState } from "react";
import type { StockStatus } from "~/db/schema/pantry.ts";
import { useTranslation } from "~/shared/i18n";
import { cn } from "~/shared/lib/utils";
import { Button } from "~/shared/ui/button";
import { StatusBadge } from "~/shared/ui/status-badge";
import type { PantryItemDetail, StorageLocation } from "../types";

export type ProductRowProps = {
	item: PantryItemDetail;
	onSetStatus: (itemId: string, status: StockStatus) => void;
	onOpen: (itemId: string) => void;
	onManageCollections?: (productId: string, productName: string) => void;
	isPending?: boolean;
	className?: string;
};

const LOCATION_KEYS = {
	pantry: "pantry.locationPantry",
	fridge: "pantry.locationFridge",
	freezer: "pantry.locationFreezer",
	counter: "pantry.locationCounter",
} as const satisfies Record<StorageLocation, string>;

export function ProductRow({
	item,
	onSetStatus,
	onOpen,
	onManageCollections,
	isPending = false,
	className,
}: ProductRowProps) {
	const { t } = useTranslation();
	const [touchStartX, setTouchStartX] = useState<number | null>(null);
	const [swipeOffset, setSwipeOffset] = useState<number>(0);
	const [showActions, setShowActions] = useState<boolean>(false);

	const handleTouchStart = (e: TouchEvent) => {
		const touch = e.touches[0];
		if (!touch) return;
		setTouchStartX(touch.clientX);
	};

	const handleTouchMove = (e: TouchEvent) => {
		if (touchStartX === null) return;
		const touch = e.touches[0];
		if (!touch) return;
		const diff = touch.clientX - touchStartX;
		// Constrain swipe offset between -120 and 0
		if (diff < 0) {
			setSwipeOffset(Math.max(-120, diff));
		} else if (diff > 0 && showActions) {
			setSwipeOffset(Math.min(0, -120 + diff));
		}
	};

	const handleTouchEnd = () => {
		if (swipeOffset < -50) {
			setShowActions(true);
			setSwipeOffset(-120);
		} else {
			setShowActions(false);
			setSwipeOffset(0);
		}
		setTouchStartX(null);
	};

	const toggleActions = () => {
		setShowActions((prev) => !prev);
		setSwipeOffset((prev) => (prev !== 0 ? 0 : -120));
	};

	// Expiry status computation
	let expiryHint: { text: string; className: string } | null = null;
	if (item.isExpired && item.daysUntilExpiry != null) {
		const days = Math.abs(item.daysUntilExpiry);
		expiryHint = {
			text: t("pantry.expiredAgo", { days: String(days) }),
			className: "text-status-expired font-semibold",
		};
	} else if (item.isExpiringSoon && item.daysUntilExpiry != null) {
		expiryHint = {
			text:
				item.daysUntilExpiry === 0
					? t("pantry.expiresToday")
					: t("pantry.expiresIn", { days: String(item.daysUntilExpiry) }),
			className: "text-status-low font-semibold",
		};
	} else if (
		item.expiresAt &&
		item.daysUntilExpiry != null &&
		item.daysUntilExpiry > 0
	) {
		expiryHint = {
			text: t("pantry.expiresIn", { days: String(item.daysUntilExpiry) }),
			className: "text-content-muted",
		};
	}

	const isItemOpened = Boolean(item.openedAt);

	return (
		<div
			className={cn(
				"relative overflow-hidden squircle squircle-m3 border border-line/30 bg-surface-raised shadow-soft transition-all",
				className,
			)}
		>
			{/* Background Actions Revealed by Swipe */}
			<div className="absolute inset-y-0 right-0 flex items-center justify-end gap-1.5 px-3 bg-surface-sunken">
				{item.status !== "low" && (
					<Button
						variant="outline"
						size="icon"
						aria-label={t("pantry.markLow")}
						disabled={isPending}
						onClick={() => onSetStatus(item.id, "low")}
						className="bg-status-low-soft text-status-low border-status-low/30 h-10 w-10"
					>
						<AlertTriangle className="size-4" aria-hidden="true" />
					</Button>
				)}

				{item.status !== "out" ? (
					<Button
						variant="outline"
						size="icon"
						aria-label={t("pantry.markOut")}
						disabled={isPending}
						onClick={() => onSetStatus(item.id, "out")}
						className="bg-status-out-soft text-status-out border-status-out/30 h-10 w-10"
					>
						<X className="size-4" aria-hidden="true" />
					</Button>
				) : (
					<Button
						variant="outline"
						size="icon"
						aria-label={t("pantry.markInStock")}
						disabled={isPending}
						onClick={() => onSetStatus(item.id, "in_stock")}
						className="bg-status-have-soft text-status-have border-status-have/30 h-10 w-10"
					>
						<Check className="size-4" aria-hidden="true" />
					</Button>
				)}

				{!isItemOpened && (
					<Button
						variant="secondary"
						size="icon"
						aria-label={t("pantry.open")}
						disabled={isPending}
						onClick={() => onOpen(item.id)}
						className="h-10 w-10"
					>
						<PackageOpen className="size-4" aria-hidden="true" />
					</Button>
				)}

				{onManageCollections ? (
					<Button
						variant="secondary"
						size="icon"
						aria-label={t("pantry.assignCollection")}
						disabled={isPending}
						onClick={() =>
							onManageCollections(item.productId, item.productName)
						}
						className="h-10 w-10"
					>
						<Tag className="size-4" aria-hidden="true" />
					</Button>
				) : null}
			</div>

			{/* Foreground Interactive Card Surface */}
			<button
				type="button"
				onTouchStart={handleTouchStart}
				onTouchMove={handleTouchMove}
				onTouchEnd={handleTouchEnd}
				style={{
					transform: `translateX(${swipeOffset}px)`,
					transition:
						touchStartX === null ? "transform 0.25s ease-out" : "none",
				}}
				className="relative z-10 flex flex-col gap-2 p-3.5 bg-surface-raised cursor-pointer select-none text-left w-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary border-none font-normal"
				onClick={toggleActions}
			>
				<div className="flex items-start justify-between gap-3">
					<div className="flex flex-col gap-0.5 min-w-0">
						<span className="font-semibold text-content-strong text-base truncate">
							{item.productName}
						</span>
						<div className="flex items-center gap-2 text-xs text-content-muted">
							{item.productBrand ? (
								<span className="font-medium text-content">
									{item.productBrand}
								</span>
							) : null}
							<span>•</span>
							<span>{t(LOCATION_KEYS[item.location])}</span>
							{isItemOpened ? (
								<>
									<span>•</span>
									<span className="text-brand font-medium">
										{t("pantry.opened")}
									</span>
								</>
							) : null}
						</div>
					</div>

					<div className="shrink-0 flex items-center gap-1.5">
						<StatusBadge status={item.isExpired ? "expired" : item.status} />
					</div>
				</div>

				{/* Expiry Hint or Extra Context */}
				{expiryHint ? (
					<div className="flex items-center justify-between text-xs pt-1 border-t border-line/20">
						<span className={expiryHint.className}>{expiryHint.text}</span>
						{item.quantity ? (
							<span className="text-content-subtle text-xs">
								{item.quantity} {item.unit ?? ""}
							</span>
						) : null}
					</div>
				) : null}
			</button>
		</div>
	);
}
