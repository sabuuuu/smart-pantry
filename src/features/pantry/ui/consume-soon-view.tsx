import {
	AlertTriangle,
	Calendar,
	CheckCircle2,
	ClockAlert,
	CookingPot,
	Sparkles,
} from "lucide-react";
import { useState } from "react";
import type { StockStatus } from "~/db/schema/pantry.ts";
import { useTranslation } from "~/shared/i18n";
import { cn } from "~/shared/lib/utils";
import { Button } from "~/shared/ui/button";
import { EmptyState } from "~/shared/ui/empty-state";
import { useExpiringPantry } from "../queries/use-expiring-pantry";
import {
	useClosePantryItem,
	useOpenPantryItem,
	useSetPantryItemStatus,
} from "../queries/use-pantry";
import { useMarkPantryItemWasted } from "../queries/use-waste-stats";
import type { PantryItemDetail } from "../types";
import { ItemDetailsModal } from "./item-details-modal";
import { ProductRow } from "./product-row";
import { WasteStatsPanel } from "./waste-stats-panel";

export type ConsumeSoonViewProps = {
	householdId: string;
	onNavigateToTonight?: () => void;
	onItemMarkedOut?: (item: PantryItemDetail) => void;
	className?: string;
};

export function ConsumeSoonView({
	householdId,
	onNavigateToTonight,
	onItemMarkedOut,
	className,
}: ConsumeSoonViewProps) {
	const { t } = useTranslation();
	const [editingItem, setEditingItem] = useState<PantryItemDetail | null>(null);
	const expiringQuery = useExpiringPantry(householdId, 7);
	const setStatusMutation = useSetPantryItemStatus({
		suppressOutToast: Boolean(onItemMarkedOut),
	});
	const openItemMutation = useOpenPantryItem();
	const closeItemMutation = useClosePantryItem();
	const markWastedMutation = useMarkPantryItemWasted();

	const items = expiringQuery.data ?? [];

	const expiredItems = items.filter(
		(item) =>
			item.isExpired ||
			(item.daysUntilExpiry != null && item.daysUntilExpiry < 0),
	);
	const urgentItems = items.filter(
		(item) =>
			!item.isExpired &&
			item.daysUntilExpiry != null &&
			item.daysUntilExpiry >= 0 &&
			item.daysUntilExpiry <= 3,
	);
	const upcomingItems = items.filter(
		(item) =>
			!item.isExpired &&
			item.daysUntilExpiry != null &&
			item.daysUntilExpiry > 3 &&
			item.daysUntilExpiry <= 7,
	);

	const handleSetStatus = (itemId: string, status: StockStatus) => {
		const target = items.find((row) => row.id === itemId);
		const transitionedToOut =
			status === "out" && target && target.status !== "out";
		setStatusMutation.mutate(
			{ householdId, itemId, status },
			{
				onSuccess: () => {
					if (transitionedToOut && target && onItemMarkedOut) {
						onItemMarkedOut(target);
					}
				},
			},
		);
	};

	const handleSetOpened = (itemId: string, opened: boolean) => {
		const mutation = opened ? openItemMutation : closeItemMutation;
		mutation.mutate({ householdId, itemId });
	};

	const handleMarkWasted = (itemId: string) => {
		markWastedMutation.mutate({ householdId, itemId });
	};

	const isPending =
		setStatusMutation.isPending ||
		openItemMutation.isPending ||
		closeItemMutation.isPending ||
		markWastedMutation.isPending;

	return (
		<div className={cn("flex flex-col gap-6", className)}>
			{/* View Header */}
			<div className="flex flex-col gap-1">
				<div className="flex items-center gap-2">
					<ClockAlert className="size-5 text-status-low" aria-hidden="true" />
					<h2 className="text-xl font-bold tracking-tight text-content-strong">
						{t("pantry.consumeTitle")}
					</h2>
				</div>
				<p className="text-sm text-content-muted">
					{t("pantry.consumeSubtitle")}
				</p>
			</div>

			{/* Loading State */}
			{expiringQuery.isLoading ? (
				<div className="flex flex-col gap-3 py-4">
					<div className="h-16 squircle squircle-m3 bg-surface-sunken animate-pulse" />
					<div className="h-16 squircle squircle-m3 bg-surface-sunken animate-pulse" />
					<div className="h-16 squircle squircle-m3 bg-surface-sunken animate-pulse" />
				</div>
			) : items.length === 0 ? (
				<EmptyState
					icon={CheckCircle2}
					title={t("pantry.consumeEmptyTitle")}
					body={t("pantry.consumeEmptyBody")}
					className="py-12"
					action={
						onNavigateToTonight ? (
							<Button onClick={onNavigateToTonight} className="gap-2">
								<Sparkles className="size-4" aria-hidden="true" />
								<span>{t("pantry.consumeViewTonight")}</span>
							</Button>
						) : undefined
					}
				/>
			) : (
				<div className="flex flex-col gap-8">
					{/* Expired Items Group */}
					{expiredItems.length > 0 ? (
						<div className="flex flex-col gap-3">
							<div className="flex items-center gap-2">
								<AlertTriangle
									className="size-4 text-status-expired"
									aria-hidden="true"
								/>
								<h3 className="text-sm font-bold uppercase tracking-wider text-status-expired">
									{t("pantry.consumeExpiredSection")} ({expiredItems.length})
								</h3>
							</div>
							<div className="flex flex-col gap-2.5">
								{expiredItems.map((item) => (
									<ProductRow
										key={item.id}
										item={item}
										onSetStatus={handleSetStatus}
										onSetOpened={handleSetOpened}
										onEditQuantity={(target) => setEditingItem(target)}
										onMarkWasted={handleMarkWasted}
										isPending={isPending}
									/>
								))}
							</div>
						</div>
					) : null}

					{/* Urgent (0-3 days) Items Group */}
					{urgentItems.length > 0 ? (
						<div className="flex flex-col gap-3">
							<div className="flex items-center gap-2">
								<ClockAlert
									className="size-4 text-status-low"
									aria-hidden="true"
								/>
								<h3 className="text-sm font-bold uppercase tracking-wider text-status-low">
									{t("pantry.consumeUrgentSection")} ({urgentItems.length})
								</h3>
							</div>
							<div className="flex flex-col gap-2.5">
								{urgentItems.map((item) => (
									<ProductRow
										key={item.id}
										item={item}
										onSetStatus={handleSetStatus}
										onSetOpened={handleSetOpened}
										onEditQuantity={(target) => setEditingItem(target)}
										onMarkWasted={handleMarkWasted}
										isPending={isPending}
									/>
								))}
							</div>
						</div>
					) : null}

					{/* Upcoming (4-7 days) Items Group */}
					{upcomingItems.length > 0 ? (
						<div className="flex flex-col gap-3">
							<div className="flex items-center gap-2">
								<Calendar
									className="size-4 text-content-muted"
									aria-hidden="true"
								/>
								<h3 className="text-sm font-bold uppercase tracking-wider text-content-strong">
									{t("pantry.consumeUpcomingSection")} ({upcomingItems.length})
								</h3>
							</div>
							<div className="flex flex-col gap-2.5">
								{upcomingItems.map((item) => (
									<ProductRow
										key={item.id}
										item={item}
										onSetStatus={handleSetStatus}
										onSetOpened={handleSetOpened}
										onEditQuantity={(target) => setEditingItem(target)}
										onMarkWasted={handleMarkWasted}
										isPending={isPending}
									/>
								))}
							</div>
						</div>
					) : null}

					{/* Cook Tonight CTA */}
					{onNavigateToTonight ? (
						<div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 squircle squircle-m3 border border-line/60 bg-surface-sunken">
							<div className="flex items-center gap-3">
								<div className="flex size-10 items-center justify-center squircle squircle-m18 bg-brand-muted text-brand shrink-0">
									<CookingPot className="size-5" aria-hidden="true" />
								</div>
								<div className="flex flex-col">
									<p className="font-semibold text-content-strong text-sm">
										{t("pantry.consumeCookTonight")}
									</p>
									<p className="text-xs text-content-muted">
										{t("recipe.tonightSubtitle")}
									</p>
								</div>
							</div>
							<Button
								onClick={onNavigateToTonight}
								className="w-full sm:w-auto shrink-0 gap-1.5"
								size="sm"
							>
								<Sparkles className="size-3.5" aria-hidden="true" />
								<span>{t("pantry.consumeViewTonight")}</span>
							</Button>
						</div>
					) : null}
				</div>
			)}

			<WasteStatsPanel householdId={householdId} />

			{editingItem ? (
				<ItemDetailsModal
					householdId={householdId}
					item={editingItem}
					isOpen={true}
					onClose={() => setEditingItem(null)}
				/>
			) : null}
		</div>
	);
}
