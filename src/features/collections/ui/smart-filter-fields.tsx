import { useTranslation } from "~/shared/i18n";
import { Button } from "~/shared/ui/button";
import { Input } from "~/shared/ui/input";
import { Label } from "~/shared/ui/label";
import type { CollectionFilter } from "../schema";

const KINDS = [
	{ value: "food", labelKey: "pantry.filterFood" },
	{ value: "drink", labelKey: "pantry.kindDrink" },
	{ value: "cleaning", labelKey: "pantry.filterCleaning" },
	{ value: "hygiene", labelKey: "pantry.filterHygiene" },
	{ value: "household", labelKey: "pantry.kindHousehold" },
	{ value: "pet", labelKey: "pantry.kindPet" },
	{ value: "other", labelKey: "pantry.kindOther" },
] as const;

const LOCATIONS = [
	{ value: "fridge", labelKey: "pantry.locationFridge" },
	{ value: "freezer", labelKey: "pantry.locationFreezer" },
	{ value: "pantry", labelKey: "pantry.locationPantry" },
	{ value: "counter", labelKey: "pantry.locationCounter" },
] as const;

const STATUSES = [
	{ value: "in_stock", labelKey: "pantry.markInStock" },
	{ value: "low", labelKey: "pantry.markLow" },
	{ value: "out", labelKey: "pantry.markOut" },
] as const;

function toggleInList<T extends string>(
	list: T[] | undefined,
	value: T,
): T[] | undefined {
	const current = list ?? [];
	const next = current.includes(value)
		? current.filter((v) => v !== value)
		: [...current, value];
	return next.length > 0 ? next : undefined;
}

export function SmartFilterFields({
	value,
	onChange,
}: {
	value: CollectionFilter;
	onChange: (next: CollectionFilter) => void;
}) {
	const { t } = useTranslation();

	return (
		<div className="flex flex-col gap-3 rounded-none bg-surface-sunken p-3 squircle squircle-m18">
			<p className="text-xs text-content-muted">
				{t("pantry.smartFilterHint")}
			</p>

			<div className="flex flex-col gap-1.5">
				<span className="text-xs font-semibold text-content-strong">
					{t("pantry.smartFilterKinds")}
				</span>
				<div className="flex flex-wrap gap-1.5">
					{KINDS.map((kind) => {
						const active = value.kinds?.includes(kind.value) ?? false;
						return (
							<Button
								key={kind.value}
								type="button"
								variant={active ? "default" : "outline"}
								size="sm"
								onClick={() =>
									onChange({
										...value,
										kinds: toggleInList(value.kinds, kind.value),
									})
								}
								className="h-8 px-2.5 text-xs"
							>
								{t(kind.labelKey)}
							</Button>
						);
					})}
				</div>
			</div>

			<div className="flex flex-col gap-1.5">
				<span className="text-xs font-semibold text-content-strong">
					{t("pantry.smartFilterLocations")}
				</span>
				<div className="flex flex-wrap gap-1.5">
					{LOCATIONS.map((loc) => {
						const active = value.locations?.includes(loc.value) ?? false;
						return (
							<Button
								key={loc.value}
								type="button"
								variant={active ? "default" : "outline"}
								size="sm"
								onClick={() =>
									onChange({
										...value,
										locations: toggleInList(value.locations, loc.value),
									})
								}
								className="h-8 px-2.5 text-xs"
							>
								{t(loc.labelKey)}
							</Button>
						);
					})}
				</div>
			</div>

			<div className="flex flex-col gap-1.5">
				<span className="text-xs font-semibold text-content-strong">
					{t("pantry.smartFilterStatuses")}
				</span>
				<div className="flex flex-wrap gap-1.5">
					{STATUSES.map((status) => {
						const active = value.statuses?.includes(status.value) ?? false;
						return (
							<Button
								key={status.value}
								type="button"
								variant={active ? "default" : "outline"}
								size="sm"
								onClick={() =>
									onChange({
										...value,
										statuses: toggleInList(value.statuses, status.value),
									})
								}
								className="h-8 px-2.5 text-xs"
							>
								{t(status.labelKey)}
							</Button>
						);
					})}
				</div>
			</div>

			<div className="grid grid-cols-2 gap-3 pt-1">
				<div className="flex flex-col gap-1">
					<Label htmlFor="smart-expiring-days" className="text-xs">
						{t("pantry.smartFilterExpiring")}
					</Label>
					<Input
						id="smart-expiring-days"
						type="number"
						min={0}
						max={90}
						placeholder="7"
						value={
							typeof value.expiringWithinDays === "number"
								? String(value.expiringWithinDays)
								: ""
						}
						onChange={(e) => {
							const raw = e.target.value.trim();
							if (raw === "") {
								onChange({ ...value, expiringWithinDays: undefined });
								return;
							}
							const parsed = Number.parseInt(raw, 10);
							if (!Number.isNaN(parsed) && parsed >= 0 && parsed <= 90) {
								onChange({ ...value, expiringWithinDays: parsed });
							}
						}}
						className="h-9 bg-surface text-xs"
					/>
				</div>

				<label className="flex items-end gap-2 pb-2 text-xs font-medium text-content-strong cursor-pointer">
					<input
						type="checkbox"
						checked={value.isStaple === true}
						onChange={(e) =>
							onChange({
								...value,
								isStaple: e.target.checked ? true : undefined,
							})
						}
						className="size-4 accent-brand"
					/>
					<span>{t("pantry.smartFilterStapleOnly")}</span>
				</label>
			</div>
		</div>
	);
}
