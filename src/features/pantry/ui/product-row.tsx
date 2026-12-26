import { PackageOpen, Pencil, Share2, Tag, Trash2 } from "lucide-react";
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

	const hasActions = Boolean(
		onManageCollections ||
			onEditQuantity ||
			(onShareProduct && item.productHouseholdId === item.householdId) ||
			onMarkWasted,
	);

	const actionButtons = (
		<div className="flex shrink-0 items-center gap-1">
			{onManageCollections ? (
				<Button
					variant="ghost"
					size="icon"
					title={t("pantry.collections")}
					aria-label={t("pantry.collections")}
					disabled={isPending}
					onClick={() => onManageCollections(item.productId, item.productName)}
					className="size-10 shrink-0 border-line bg-surface-sunken text-content-muted hover:bg-brand-muted hover:text-brand sm:size-9.5"
				>
					<Tag aria-hidden="true" />
				</Button>
			) : null}

			<Button
				variant="ghost"
				size="icon"
				title={t(isOpened ? "pantry.markNotOpened" : "pantry.markOpened")}
				aria-label={t(isOpened ? "pantry.markNotOpened" : "pantry.markOpened")}
				aria-pressed={isOpened}
				disabled={isPending}
				onClick={() => onSetOpened(item.id, !isOpened)}
				className={cn(
					"size-10 shrink-0 hover:bg-brand-muted hover:text-brand sm:size-9.5",
					isOpened ? "text-brand" : "text-content-muted",
				)}
			>
				<PackageOpen aria-hidden="true" />
			</Button>

			{onEditQuantity ? (
				<Button
					variant="ghost"
					size="icon"
					title={t("pantry.editItemTitle")}
					aria-label={t("pantry.editItemTitle")}
					disabled={isPending}
					onClick={() => onEditQuantity(item)}
					className={cn(
						"size-10 shrink-0 hover:bg-brand-muted hover:text-brand sm:size-9.5",
						formattedQty || item.expiresAt
							? "text-brand"
							: "text-content-muted",
					)}
				>
					<Pencil aria-hidden="true" />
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
					className="size-10 shrink-0 text-content-muted hover:bg-brand-muted hover:text-brand sm:size-9.5"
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
					className="size-10 shrink-0 text-content-muted hover:bg-status-expired-soft hover:text-status-expired sm:size-9.5"
				>
					<Trash2 aria-hidden="true" />
				</Button>
			) : null}
		</div>
	);

	return (
		<div
			className={cn(
				"squircle squircle-m3 flex flex-col gap-2 border border-line/50 bg-surface-raised px-3.5 py-3 shadow-soft sm:gap-1.5 sm:py-2.5 sm:pr-1.5",
				className,
			)}
		>
			{/* Row 1: name + urgent badges on the left, always-visible status switch on the right */}
			<div className="flex items-center gap-2">
				<div className="flex min-w-0 flex-1 items-center gap-1.5">
					<p className="min-w-0 truncate font-semibold text-content-strong">
						{item.productName}
					</p>

					{hasCollections ? (
						<Badge
							tone="brand"
							title={t("pantry.inCollections", {
								names: item.collections.join(", "),
							})}
							className="hidden max-w-24 gap-0.5 px-2 py-0.5 text-xs font-semibold tracking-normal normal-case sm:inline-flex"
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

				{/* On wider screens the icon actions stay inline with the segmented control */}
				<div className="hidden sm:flex">{actionButtons}</div>
			</div>

			{/* Row 2: context line + mobile secondary actions so product names keep full breathing room */}
			{meta.length > 0 || expiry || hasCollections || hasActions ? (
				<div className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-1.5 text-xs sm:flex-nowrap">
					<div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-0.5">
						{hasCollections ? (
							<Badge
								tone="brand"
								title={t("pantry.inCollections", {
									names: item.collections.join(", "),
								})}
								className="inline-flex max-w-28 gap-0.5 px-2 py-0.5 text-xs font-semibold tracking-normal normal-case sm:hidden"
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
						{meta.length > 0 ? (
							<p className="min-w-0 truncate text-content-muted">
								{meta.join(" · ")}
							</p>
						) : null}
						{expiry ? (
							<span className={cn("shrink-0 font-semibold", expiry.tone)}>
								{expiry.text}
							</span>
						) : null}
					</div>

					<div className="ml-auto flex shrink-0 sm:hidden">{actionButtons}</div>
				</div>
			) : null}
		</div>
	);
}
