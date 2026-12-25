import { useEffect, useState } from "react";
import { useTranslation } from "~/shared/i18n";
import { UNIT_OPTIONS } from "~/shared/lib/units";
import { Button } from "~/shared/ui/button";
import { Input } from "~/shared/ui/input";
import { Label } from "~/shared/ui/label";
import { ResponsiveModal } from "~/shared/ui/responsive-modal";
import { useUpdatePantryItemQuantity } from "../queries/use-pantry";
import type { PantryItemDetail } from "../types";

export type QuantityModalProps = {
	householdId: string;
	item: PantryItemDetail;
	isOpen: boolean;
	onClose: () => void;
};

export function QuantityModal({
	householdId,
	item,
	isOpen,
	onClose,
}: QuantityModalProps) {
	const { t } = useTranslation();
	const updateMutation = useUpdatePantryItemQuantity();

	const [quantity, setQuantity] = useState(item.quantity ?? "");
	const [unit, setUnit] = useState(item.unit ?? "g");

	useEffect(() => {
		setQuantity(item.quantity ?? "");
		setUnit(item.unit ?? "g");
	}, [item.quantity, item.unit]);

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		const trimmed = quantity.trim();
		updateMutation.mutate(
			{
				householdId,
				itemId: item.id,
				quantity: trimmed ? trimmed : null,
				unit: trimmed ? unit.trim() || null : null,
			},
			{ onSuccess: () => onClose() },
		);
	};

	const handleClear = () => {
		updateMutation.mutate(
			{ householdId, itemId: item.id, quantity: null, unit: null },
			{ onSuccess: () => onClose() },
		);
	};

	return (
		<ResponsiveModal
			open={isOpen}
			onOpenChange={(open) => {
				if (!open) onClose();
			}}
			title={t("pantry.quantityTitle")}
			description={item.productName}
		>
			<form onSubmit={handleSubmit} className="flex flex-col gap-4 py-1">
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

				<div className="flex items-center justify-between gap-2 pt-2 border-t border-line/30">
					<Button
						type="button"
						variant="ghost"
						size="sm"
						disabled={updateMutation.isPending}
						onClick={handleClear}
					>
						{t("pantry.quantityClear")}
					</Button>
					<div className="flex items-center gap-2">
						<Button type="button" variant="outline" size="sm" onClick={onClose}>
							{t("pantry.cancel")}
						</Button>
						<Button type="submit" size="sm" loading={updateMutation.isPending}>
							{t("pantry.save")}
						</Button>
					</div>
				</div>
			</form>
		</ResponsiveModal>
	);
}
