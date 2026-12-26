import { useEffect, useState } from "react";
import type { StorageLocation } from "~/db/schema/products.ts";
import { useTranslation } from "~/shared/i18n";
import { UNIT_OPTIONS } from "~/shared/lib/units";
import { Button } from "~/shared/ui/button";
import { Input } from "~/shared/ui/input";
import { Label } from "~/shared/ui/label";
import { ResponsiveModal } from "~/shared/ui/responsive-modal";
import { useUpdatePantryItemDetails } from "../queries/use-pantry";
import { addDays, formatIsoDate } from "../services/expiry-service";
import type { PantryItemDetail } from "../types";

const LOCATIONS: readonly {
	value: StorageLocation;
	labelKey:
		| "pantry.locationPantry"
		| "pantry.locationFridge"
		| "pantry.locationFreezer"
		| "pantry.locationCounter";
}[] = [
	{ value: "pantry", labelKey: "pantry.locationPantry" },
	{ value: "fridge", labelKey: "pantry.locationFridge" },
	{ value: "freezer", labelKey: "pantry.locationFreezer" },
	{ value: "counter", labelKey: "pantry.locationCounter" },
];

const EXPIRY_OFFSETS = [
	{ days: 3, labelKey: "pantry.expiryPlus3" },
	{ days: 7, labelKey: "pantry.expiryPlus7" },
	{ days: 30, labelKey: "pantry.expiryPlus30" },
] as const;

export type ItemDetailsModalProps = {
	householdId: string;
	item: PantryItemDetail;
	isOpen: boolean;
	onClose: () => void;
};

/**
 * Single modal to tweak a pantry item's storage location, expiry date (with
 * quick offset chips), and optional quantity/unit without deleting and re-adding.
 */
export function ItemDetailsModal({
	householdId,
	item,
	isOpen,
	onClose,
}: ItemDetailsModalProps) {
	const { t } = useTranslation();
	const updateMutation = useUpdatePantryItemDetails();

	const [location, setLocation] = useState<StorageLocation>(item.location);
	const [expiresAt, setExpiresAt] = useState(item.expiresAt ?? "");
	const [quantity, setQuantity] = useState(item.quantity ?? "");
	const [unit, setUnit] = useState(item.unit ?? "g");

	useEffect(() => {
		setLocation(item.location);
		setExpiresAt(item.expiresAt ?? "");
		setQuantity(item.quantity ?? "");
		setUnit(item.unit ?? "g");
	}, [item.location, item.expiresAt, item.quantity, item.unit]);

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		const trimmedQty = quantity.trim();
		const trimmedDate = expiresAt.trim();

		updateMutation.mutate(
			{
				householdId,
				itemId: item.id,
				location,
				expiresAt: trimmedDate ? trimmedDate : null,
				quantity: trimmedQty ? trimmedQty : null,
				unit: trimmedQty ? unit.trim() || null : null,
			},
			{ onSuccess: () => onClose() },
		);
	};

	return (
		<ResponsiveModal
			open={isOpen}
			onOpenChange={(open) => {
				if (!open) onClose();
			}}
			title={t("pantry.editItemTitle")}
			description={item.productName}
		>
			<form onSubmit={handleSubmit} className="flex flex-col gap-4 py-1">
				{/* Storage location */}
				<div className="flex flex-col gap-1.5">
					<Label>{t("pantry.locationLabel")}</Label>
					<div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
						{LOCATIONS.map((loc) => (
							<Button
								key={loc.value}
								type="button"
								variant={location === loc.value ? "default" : "outline"}
								size="sm"
								className="h-10 text-xs font-medium"
								onClick={() => setLocation(loc.value)}
							>
								{t(loc.labelKey)}
							</Button>
						))}
					</div>
				</div>

				{/* Expiry date with quick chips */}
				<div className="flex flex-col gap-1.5">
					<Label htmlFor="pantry-expiry-input">{t("pantry.expiryLabel")}</Label>
					<Input
						id="pantry-expiry-input"
						type="date"
						value={expiresAt}
						onChange={(e) => setExpiresAt(e.target.value)}
					/>
					<div className="flex flex-wrap items-center gap-1.5 pt-0.5">
						{EXPIRY_OFFSETS.map((preset) => (
							<Button
								key={preset.days}
								type="button"
								variant="secondary"
								size="sm"
								className="h-8 px-2.5 text-xs"
								onClick={() =>
									setExpiresAt(formatIsoDate(addDays(new Date(), preset.days)))
								}
							>
								{t(preset.labelKey)}
							</Button>
						))}
						{expiresAt ? (
							<Button
								type="button"
								variant="ghost"
								size="sm"
								className="h-8 px-2.5 text-xs text-content-muted"
								onClick={() => setExpiresAt("")}
							>
								{t("pantry.expiryClear")}
							</Button>
						) : null}
					</div>
				</div>

				{/* Optional quantity & unit */}
				<div className="grid grid-cols-2 gap-3">
					<div className="flex flex-col gap-1.5">
						<Label htmlFor="pantry-qty-input">
							{t("pantry.quantityLabel")}
						</Label>
						<Input
							id="pantry-qty-input"
							type="text"
							inputMode="decimal"
							placeholder="500"
							value={quantity}
							onChange={(e) => setQuantity(e.target.value)}
						/>
					</div>
					<div className="flex flex-col gap-1.5">
						<Label htmlFor="pantry-unit-select">{t("pantry.unitLabel")}</Label>
						<select
							id="pantry-unit-select"
							value={unit}
							onChange={(e) => setUnit(e.target.value)}
							className="h-12 px-3 bg-surface-sunken text-sm text-content-strong border border-line squircle squircle-m18 outline-none focus:ring-2 focus:ring-ring"
						>
							{UNIT_OPTIONS.map((opt) => (
								<option key={opt} value={opt}>
									{opt}
								</option>
							))}
						</select>
					</div>
				</div>

				<div className="flex items-center justify-end gap-2 pt-2 border-t border-line/30">
					<Button
						type="button"
						variant="outline"
						size="sm"
						className="h-10 sm:h-9"
						onClick={onClose}
					>
						{t("pantry.cancel")}
					</Button>
					<Button
						type="submit"
						size="sm"
						className="h-10 sm:h-9"
						loading={updateMutation.isPending}
					>
						{t("pantry.save")}
					</Button>
				</div>
			</form>
		</ResponsiveModal>
	);
}
