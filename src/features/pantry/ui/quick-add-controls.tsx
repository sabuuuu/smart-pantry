import { Camera, Clock, ScanBarcode, Search, X } from "lucide-react";
import type { ProductKind } from "~/features/products";
import { useTranslation } from "~/shared/i18n";
import { Button } from "~/shared/ui/button";
import { Input } from "~/shared/ui/input";

const EXPIRY_PRESETS = [
	{ days: null, labelKey: "pantry.expiryPresetDefault" },
	{ days: 3, labelKey: "pantry.expiryPlus3" },
	{ days: 7, labelKey: "pantry.expiryPlus7" },
	{ days: 30, labelKey: "pantry.expiryPlus30" },
] as const;

export function QuickAddControls({
	query,
	onQueryChange,
	selectedKind,
	onKindChange,
	expiryDays,
	onExpiryDaysChange,
	onOpenScanner,
	onOpenPhotoScan,
}: {
	query: string;
	onQueryChange: (value: string) => void;
	selectedKind: ProductKind | undefined;
	onKindChange: (kind: ProductKind | undefined) => void;
	expiryDays: number | null;
	onExpiryDaysChange: (days: number | null) => void;
	onOpenScanner: () => void;
	onOpenPhotoScan: () => void;
}) {
	const { t } = useTranslation();

	return (
		<div className="flex flex-col gap-3 pt-1">
			<div className="flex items-center gap-2">
				<div className="relative flex-1 flex items-center">
					<Search
						className="absolute left-3.5 size-4 text-content-subtle pointer-events-none"
						aria-hidden="true"
					/>
					<Input
						value={query}
						onChange={(e) => onQueryChange(e.target.value)}
						placeholder={t("pantry.searchPlaceholder")}
						className="pl-10 pr-9 h-11 text-sm bg-surface-raised"
						autoFocus
					/>
					{query ? (
						<Button
							variant="ghost"
							size="sm"
							className="absolute right-1.5 h-7 w-7 p-0"
							onClick={() => onQueryChange("")}
						>
							<X className="size-3.5" aria-hidden="true" />
						</Button>
					) : null}
				</div>
				<Button
					variant="outline"
					size="icon"
					className="size-11 shrink-0 bg-surface-raised border-line text-content hover:text-content-strong"
					onClick={onOpenScanner}
					aria-label={t("pantry.scanBarcode")}
				>
					<ScanBarcode className="size-5" />
				</Button>
				<Button
					variant="outline"
					size="icon"
					className="size-11 shrink-0 bg-surface-raised border-line text-content hover:text-content-strong"
					onClick={onOpenPhotoScan}
					aria-label={t("pantry.photoScanAction")}
				>
					<Camera className="size-5" />
				</Button>
			</div>

			{/* Category chips */}
			<div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
				<Button
					variant={selectedKind === undefined ? "default" : "outline"}
					size="sm"
					className="h-7 text-xs px-2.5 rounded-full"
					onClick={() => onKindChange(undefined)}
				>
					{t("pantry.filterAll")}
				</Button>
				<Button
					variant={selectedKind === "food" ? "default" : "outline"}
					size="sm"
					className="h-7 text-xs px-2.5 rounded-full"
					onClick={() => onKindChange("food")}
				>
					{t("pantry.filterFood")}
				</Button>
				<Button
					variant={selectedKind === "cleaning" ? "default" : "outline"}
					size="sm"
					className="h-7 text-xs px-2.5 rounded-full"
					onClick={() => onKindChange("cleaning")}
				>
					{t("pantry.filterCleaning")}
				</Button>
				<Button
					variant={selectedKind === "hygiene" ? "default" : "outline"}
					size="sm"
					className="h-7 text-xs px-2.5 rounded-full"
					onClick={() => onKindChange("hygiene")}
				>
					{t("pantry.filterHygiene")}
				</Button>
			</div>

			{/* Expiry preset chips */}
			<div className="flex flex-wrap items-center gap-1.5">
				<span className="flex items-center gap-1 text-xs text-content-muted">
					<Clock className="size-3.5" aria-hidden="true" />
					{t("pantry.expiryPresetLabel")}:
				</span>
				{EXPIRY_PRESETS.map((preset) => (
					<Button
						key={String(preset.days)}
						type="button"
						variant={expiryDays === preset.days ? "default" : "outline"}
						size="sm"
						className="h-7 px-2.5 text-xs rounded-full"
						onClick={() => onExpiryDaysChange(preset.days)}
					>
						{t(preset.labelKey)}
					</Button>
				))}
			</div>
		</div>
	);
}
