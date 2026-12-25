import { PackageOpen, Scale, Share2, Tag, Trash2 } from "lucide-react";
import type { StockStatus } from "~/db/schema/pantry.ts";
import { useTranslation } from "~/shared/i18n";
import { formatQuantity } from "~/shared/lib/units";
import { cn } from "~/shared/lib/utils";
import { Badge } from "~/shared/ui/badge";
import { Button } from "~/shared/ui/button";
import { StatusSegmented } from "~/shared/ui/status-segmented";
import type { PantryItemDetail } from "../types";
import { ExpiryBadge } from "./expiry-badge";

export type ProductRowProps = {
	item: PantryItemDetail;
	onSetStatus: (itemId: string, status: StockStatus) => void;
	/** `opened` is the state being moved to, so a mistap can be walked back. */
	onSetOpened: (itemId: string, opened: boolean) => void;
	onManageCollections?: (productId: string, productName: string) => void;
	onEditQuantity?: (item: PantryItemDetail) => void;
	onShareProduct?: (productId: string, productName: string) => void;
	onMarkWasted?: (itemId: string) => void;
	isPending?: boolean;
	className?: string;
};

const LOCATION_KEYS = {
	pantry: "pantry.locationPantry",
	fridge: "pantry.locationFridge",
	freezer: "pantry.locationFreezer",
	counter: "pantry.locationCounter",
} as const;

/** Beyond this, a date is shelf-life trivia rather than something to act on. */
const META_EXPIRY_DAYS = 30;

/**
 * Expiry is its own axis, not a status.
 *
 * The old row rendered `isExpired ? "expired" : status` in a single badge, so an
 * expired item's stock level became invisible — you could not tell whether the
 * yoghurt at the back was full or nearly gone. What you have and how long it
 * lasts are separate questions and now have separate slots.
 */
function useExpiryNote(item: PantryItemDetail) {
	const { t } = useTranslation();

	if (item.isExpired && item.daysUntilExpiry != null) {
		return {
			text: t("pantry.expiredAgo", {
				days: String(Math.abs(item.daysUntilExpiry)),
			}),
			tone: "text-status-expired",
		};
	}
	if (item.isExpiringSoon && item.daysUntilExpiry != null) {
		return {
			text:
				item.daysUntilExpiry === 0
					? t("pantry.expiresToday")
					: t("pantry.expiresIn", { days: String(item.daysUntilExpiry) }),
			tone: "text-status-low",
		};
	}
	// Anything further out is context, not a warning — it stays in the meta line.
	return null;
}

export function ProductRow({
	item,
	onSetStatus,
	onSetOpened,
	onManageCollections,
	onEditQuantity,
	onShareProduct,
	onMarkWasted,
	isPending,
	className,
}: ProductRowProps) {
	const { t } = useTranslation();
	const expiry = useExpiryNote(item);
	const isOpened = Boolean(item.openedAt);
	const hasCollections = item.collections.length > 0;

	const formattedQty = formatQuantity(item.quantity, item.unit);
	const meta = [
		item.productBrand,
		formattedQty,
		t(LOCATION_KEYS[item.location]),
		// The icon marks it too, but an icon alone is a thing to decode.
		isOpened ? t("pantry.opened") : null,
		// Only within the month. "Expires in 120d" is true and useless — it reads
		// as noise on every shelf-stable item in the list.
		!expiry &&
		item.daysUntilExpiry != null &&
		item.daysUntilExpiry > 0 &&
		item.daysUntilExpiry <= META_EXPIRY_DAYS
			? t("pantry.expiresIn", { days: String(item.daysUntilExpiry) })
			: null,
	].filter((part): part is string => Boolean(part));

	return (
		<div
			className={cn(
				"squircle squircle-m3 flex flex-col gap-1.5 border border-line/50 bg-surface-raised py-2.5 pr-1 pl-3.5 shadow-soft",
				className,
			)}
		>
			<div className="flex items-center gap-1">
				<div className="flex min-w-0 flex-1 items-center gap-1.5">
					<p className="min-w-0 truncate font-semibold text-content-strong">
						{item.productName}
					</p>

					{/* Collections are the household's own grouping, so the badge sits
					    with the name rather than in the meta line of system facts. */}
					{hasCollections ? (
						<Badge
							tone="brand"
							title={t("pantry.inCollections", {
								names: item.collections.join(", "),
							})}
							className="max-w-14 gap-0.5 px-2 py-0.5 text-[0.6875rem] font-semibold tracking-normal normal-case"
						>
							<span className="truncate">{item.collections[0]}</span>
							{item.collections.length > 1 ? (
								<span className="shrink-0 opacity-70">
									{t("pantry.collectionsMore", {
										count: String(item.collections.length - 1),
									})}
								</span>
							) : null}
						</Badge>
					) : null}

					{/* Expiry pill for urgent dates (expired or <= 7 days) */}
					{item.daysUntilExpiry != null &&
					(item.isExpired || item.daysUntilExpiry <= 7) ? (
						<ExpiryBadge
							daysUntilExpiry={item.daysUntilExpiry}
							isExpired={item.isExpired}
							isExpiringSoon={item.isExpiringSoon}
							compact
						/>
					) : null}
				</div>

				<StatusSegmented
					value={item.status}
					onChange={(next) => onSetStatus(item.id, next)}
					disabled={isPending}
					className="shrink-0"
				/>

				{/* 2.375rem is the segmented control's outer height (32px track + its
				    padding and border), so these read as its siblings rather than as
				    a smaller second tier of actions. */}
				{onManageCollections ? (
					<Button
						variant="ghost"
						size="icon"
						title={t("pantry.collections")}
						aria-label={t("pantry.collections")}
						disabled={isPending}
						onClick={() =>
							onManageCollections(item.productId, item.productName)
						}
						className="size-9.5 shrink-0 border-line bg-surface-sunken text-content-muted hover:bg-brand-muted hover:text-brand"
					>
						<Tag aria-hidden="true" />
					</Button>
				) : null}

				{/* One button, both directions. It sits under the thumb on a
				    crowded row, so it gets mistapped; tapping again puts the item
				    back, sealed expiry and all. Tinted while open, so the row
				    still shows the state at a glance. */}
				<Button
					variant="ghost"
					size="icon"
					title={t(isOpened ? "pantry.markNotOpened" : "pantry.markOpened")}
					aria-label={t(
						isOpened ? "pantry.markNotOpened" : "pantry.markOpened",
					)}
					aria-pressed={isOpened}
					disabled={isPending}
					onClick={() => onSetOpened(item.id, !isOpened)}
					className={cn(
						"size-9.5 shrink-0 hover:bg-brand-muted hover:text-brand",
						isOpened ? "text-brand" : "text-content-muted",
					)}
				>
					<PackageOpen aria-hidden="true" />
				</Button>

				{onEditQuantity ? (
					<Button
						variant="ghost"
						size="icon"
						title={t("pantry.quantityTitle")}
						aria-label={t("pantry.quantityTitle")}
						disabled={isPending}
						onClick={() => onEditQuantity(item)}
						className={cn(
							"size-9.5 shrink-0 hover:bg-brand-muted hover:text-brand",
							formattedQty ? "text-brand" : "text-content-muted",
						)}
					>
						<Scale aria-hidden="true" />
					</Button>
				) : null}

				{onShareProduct && item.productHouseholdId === item.householdId ? (
					<Button
						variant="ghost"
						size="icon"
						title={t("pantry.shareProductTitle")}
						aria-label={t("pantry.shareProductTitle")}
						disabled={isPending}
						onClick={() => onShareProduct(item.productId, item.productName)}
						className="size-9.5 shrink-0 text-content-muted hover:bg-brand-muted hover:text-brand"
					>
						<Share2 aria-hidden="true" />
					</Button>
				) : null}

				{onMarkWasted ? (
					<Button
						variant="ghost"
						size="icon"
						title={t("pantry.markWasted")}
						aria-label={t("pantry.markWasted")}
						disabled={isPending}
						onClick={() => onMarkWasted(item.id)}
						className="size-9.5 shrink-0 text-content-muted hover:bg-status-expired-soft hover:text-status-expired"
					>
						<Trash2 aria-hidden="true" />
					</Button>
				) : null}
			</div>

			{/* Context under the controls: none of it is actionable, and the expiry
			    note keeps its colour so an urgent one still carries. */}
			{meta.length > 0 || expiry ? (
				<div className="flex min-w-0 items-center gap-2 text-xs">
					{meta.length > 0 ? (
						<p className="truncate text-content-muted">{meta.join(" · ")}</p>
					) : null}
					{expiry ? (
						<span className={cn("shrink-0 font-semibold", expiry.tone)}>
							{expiry.text}
						</span>
					) : null}
				</div>
			) : null}
		</div>
	);
}
