import { Check } from "lucide-react";
import { useTranslation } from "~/shared/i18n";
import { cn } from "~/shared/lib/utils";
import { Badge } from "~/shared/ui/badge";
import { Button } from "~/shared/ui/button";
import type { ScannedPantryCandidate } from "../services/photo-scan-service";

export function ScannedItemsList({
	items,
	selectedIds,
	isCommitting,
	onToggle,
	onLocationChange,
	onCommit,
}: {
	items: ScannedPantryCandidate[];
	selectedIds: ReadonlySet<string>;
	isCommitting: boolean;
	onToggle: (tempId: string) => void;
	onLocationChange: (
		tempId: string,
		location: ScannedPantryCandidate["location"],
	) => void;
	onCommit: () => void;
}) {
	const { t } = useTranslation();

	if (items.length === 0) {
		return (
			<p className="py-4 text-center text-sm text-content-muted">
				{t("pantry.photoScanEmpty")}
			</p>
		);
	}

	return (
		<div className="flex flex-col gap-3">
			<ul className="flex max-h-[45vh] flex-col gap-2 overflow-y-auto pr-1">
				{items.map((row) => {
					const checked = selectedIds.has(row.tempId);
					return (
						<li
							key={row.tempId}
							className="flex items-center gap-2.5 border border-line bg-surface-sunken p-3 squircle squircle-m18"
						>
							<button
								type="button"
								aria-pressed={checked}
								onClick={() => onToggle(row.tempId)}
								className={cn(
									"flex size-6 shrink-0 items-center justify-center border squircle squircle-m15",
									checked
										? "border-status-have bg-status-have text-surface-raised"
										: "border-content/25 bg-surface-raised",
								)}
							>
								{checked ? <Check className="size-3.5" /> : null}
							</button>
							<div className="min-w-0 flex-1">
								<p className="truncate text-sm font-semibold text-content-strong">
									{row.matchedProductName ?? row.name}
								</p>
								<div className="flex flex-wrap items-center gap-1.5 pt-0.5">
									<Badge
										tone={row.matchedProductId ? "have" : "brand"}
										className="text-xs normal-case tracking-normal"
									>
										{row.matchedProductId
											? t("pantry.photoScanMatched")
											: t("pantry.photoScanCustom")}
									</Badge>
									{row.quantity ? (
										<span className="text-xs text-content-muted">
											{row.quantity} {row.unit ?? ""}
										</span>
									) : null}
								</div>
							</div>
							<select
								aria-label={t("pantry.locationLabel")}
								value={row.location}
								onChange={(e) =>
									onLocationChange(
										row.tempId,
										e.target.value as ScannedPantryCandidate["location"],
									)
								}
								className="h-9 shrink-0 border border-line bg-surface-raised px-2 text-xs text-content-strong squircle squircle-m18"
							>
								<option value="pantry">{t("pantry.locationPantry")}</option>
								<option value="fridge">{t("pantry.locationFridge")}</option>
								<option value="freezer">{t("pantry.locationFreezer")}</option>
								<option value="counter">{t("pantry.locationCounter")}</option>
							</select>
						</li>
					);
				})}
			</ul>

			<Button
				type="button"
				loading={isCommitting}
				disabled={selectedIds.size === 0}
				onClick={onCommit}
				className="h-12 w-full"
			>
				{t("pantry.photoScanAddSelected", {
					count: String(selectedIds.size),
				})}
			</Button>
		</div>
	);
}
