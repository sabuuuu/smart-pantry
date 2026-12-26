import { Search, X } from "lucide-react";
import { useTranslation } from "~/shared/i18n";
import { Button } from "~/shared/ui/button";
import { Input } from "~/shared/ui/input";
import {
	hasActivePantryFilter,
	type PantryFilterOptions,
	type PantryLocationFilter,
	type PantrySortBy,
	type PantryStatusFilter,
} from "../services/pantry-filter";

export type PantryFilterBarProps = {
	value: PantryFilterOptions;
	onChange: (next: PantryFilterOptions) => void;
	onReset: () => void;
};

export function PantryFilterBar({
	value,
	onChange,
	onReset,
}: PantryFilterBarProps) {
	const { t } = useTranslation();
	const active = hasActivePantryFilter(value);

	return (
		<div className="flex flex-col gap-2">
			<div className="relative flex items-center">
				<Search
					className="pointer-events-none absolute left-3 size-4 text-content-subtle"
					aria-hidden="true"
				/>
				<Input
					value={value.query}
					onChange={(e) => onChange({ ...value, query: e.target.value })}
					placeholder={t("pantry.filterSearchPlaceholder")}
					className="h-10 bg-surface-raised pl-9 pr-9 text-sm shadow-xs"
				/>
				{value.query ? (
					<Button
						type="button"
						variant="ghost"
						size="icon"
						aria-label={t("common.close")}
						className="absolute right-1 h-8 w-8 text-content-muted"
						onClick={() => onChange({ ...value, query: "" })}
					>
						<X className="size-4" aria-hidden="true" />
					</Button>
				) : null}
			</div>

			<div className="grid grid-cols-3 gap-1.5 sm:flex sm:items-center sm:gap-2">
				<select
					aria-label={t("pantry.filterLocationLabel")}
					value={value.location}
					onChange={(e) =>
						onChange({
							...value,
							location: e.target.value as PantryLocationFilter,
						})
					}
					className="h-9 min-w-0 bg-surface-sunken px-2.5 text-xs font-medium text-content-strong border border-line squircle squircle-m18 outline-none focus:ring-2 focus:ring-ring"
				>
					<option value="all">
						{t("pantry.filterLocationLabel")}: {t("pantry.filterAll")}
					</option>
					<option value="pantry">{t("pantry.locationPantry")}</option>
					<option value="fridge">{t("pantry.locationFridge")}</option>
					<option value="freezer">{t("pantry.locationFreezer")}</option>
					<option value="counter">{t("pantry.locationCounter")}</option>
				</select>

				<select
					aria-label={t("pantry.filterStatusLabel")}
					value={value.status}
					onChange={(e) =>
						onChange({
							...value,
							status: e.target.value as PantryStatusFilter,
						})
					}
					className="h-9 min-w-0 bg-surface-sunken px-2.5 text-xs font-medium text-content-strong border border-line squircle squircle-m18 outline-none focus:ring-2 focus:ring-ring"
				>
					<option value="all">
						{t("pantry.filterStatusLabel")}: {t("pantry.filterAll")}
					</option>
					<option value="in_stock">{t("pantry.markInStock")}</option>
					<option value="low">{t("pantry.markLow")}</option>
					<option value="out">{t("pantry.markOut")}</option>
					<option value="expiring">{t("pantry.filterExpiring")}</option>
				</select>

				<select
					aria-label={t("pantry.sortLabel")}
					value={value.sortBy}
					onChange={(e) =>
						onChange({ ...value, sortBy: e.target.value as PantrySortBy })
					}
					className="h-9 min-w-0 bg-surface-sunken px-2.5 text-xs font-medium text-content-strong border border-line squircle squircle-m18 outline-none focus:ring-2 focus:ring-ring"
				>
					<option value="name">
						{t("pantry.sortLabel")}: {t("pantry.sortName")}
					</option>
					<option value="expiry">
						{t("pantry.sortLabel")}: {t("pantry.sortExpiry")}
					</option>
					<option value="status">
						{t("pantry.sortLabel")}: {t("pantry.sortStatus")}
					</option>
				</select>

				{active ? (
					<Button
						type="button"
						variant="ghost"
						size="sm"
						onClick={onReset}
						className="col-span-3 h-8 text-xs text-content-muted hover:text-content sm:ml-auto"
					>
						{t("pantry.clearFilters")}
					</Button>
				) : null}
			</div>
		</div>
	);
}
