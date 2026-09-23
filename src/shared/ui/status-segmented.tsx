import { AlertTriangle, Check, X } from "lucide-react";
import { useId } from "react";
import type { StockStatus } from "~/db/schema/pantry.ts";
import { useTranslation } from "~/shared/i18n";
import { cn } from "~/shared/lib/utils";

const SEGMENTS = [
	// Short forms throughout: this control sits inline beside the product name,
	// and every character it takes is one the name loses.
	{ status: "in_stock", icon: Check, labelKey: "status.haveShort" },
	{ status: "low", icon: AlertTriangle, labelKey: "status.lowShort" },
	{ status: "out", icon: X, labelKey: "status.outShort" },
] as const;

/**
 * Each segment stays inside its own hue, selected or not.
 *
 * Hover used to fall back to the raised surface, so pointing at the green
 * segment flashed white — the colour of nothing, on a card that is already
 * white. Unselected segments tint towards their status, and a selected one
 * deepens rather than changing hue.
 */
const TONE: Record<StockStatus, string> = {
	in_stock: [
		"hover:bg-status-have-soft hover:text-status-have",
		"peer-checked:bg-status-have peer-checked:text-surface-raised",
		"peer-checked:hover:bg-status-have/85",
	].join(" "),
	low: [
		"hover:bg-status-low-soft hover:text-status-low",
		"peer-checked:bg-status-low peer-checked:text-surface-raised",
		"peer-checked:hover:bg-status-low/85",
	].join(" "),
	out: [
		"hover:bg-status-out-soft hover:text-status-out",
		"peer-checked:bg-status-out peer-checked:text-surface-raised",
		"peer-checked:hover:bg-status-out/85",
	].join(" "),
};

/**
 * The three-way stock switch from DESIGN.md §5.3.
 *
 * Replaces a hidden swipe drawer of unlabelled icons. Setting stock is the
 * action taken daily — PRODUCT.md budgets it at under two seconds — so it is
 * always visible and always one tap, never behind a gesture that has to be
 * discovered first. The current status is always spelled out next to its icon,
 * so colour alone never carries it.
 *
 * Built on native radios rather than buttons with `role="radio"`, so arrow-key
 * navigation and group semantics come from the platform instead of being
 * reimplemented.
 */
export function StatusSegmented({
	value,
	onChange,
	disabled,
	className,
}: {
	value: StockStatus;
	onChange: (next: StockStatus) => void;
	disabled?: boolean;
	className?: string;
}) {
	const { t } = useTranslation();
	const groupName = useId();

	return (
		<fieldset
			disabled={disabled}
			className={cn(
				// Sized to its labels, not stretched: the row has other work to do.
				"squircle squircle-m18 inline-grid grid-flow-col gap-0.5 border border-line bg-surface-sunken p-0.5",
				"disabled:opacity-50",
				className,
			)}
		>
			<legend className="sr-only">{t("pantry.statusGroupLabel")}</legend>

			{SEGMENTS.map(({ status, icon: Icon, labelKey }) => {
				const label = t(labelKey);
				const isSelected = value === status;

				return (
					<label
						key={status}
						title={label}
						className="tap-spring squircle squircle-m15 relative flex min-w-0 cursor-pointer items-center justify-center"
					>
						<input
							type="radio"
							name={groupName}
							value={status}
							checked={isSelected}
							onChange={() => onChange(status)}
							aria-label={label}
							className="peer sr-only"
						/>
						<span
							className={cn(
								"squircle squircle-m15 flex h-8 items-center justify-center gap-1 px-1.5",
								"text-xs font-semibold whitespace-nowrap text-content-muted transition-colors",
								// Only the segment that just became selected animates.
								"peer-checked:pop-in",
								// Beats the plain `hover:text-*` below, which would otherwise
								// repaint a selected segment's label in its own dark tone.
								"peer-checked:hover:text-surface-raised",
								"peer-focus-visible:ring-1 peer-focus-visible:ring-ring/50",
								TONE[status],
							)}
						>
							<Icon className="size-3.5 shrink-0" aria-hidden="true" />
							{/* Only the current status spells itself out. All three labels
							    at once cost ~180px on a 412px phone, which left nothing for
							    the product name; the unselected two keep theirs as the
							    accessible name and the tooltip. */}
							{isSelected ? <span>{label}</span> : null}
						</span>
					</label>
				);
			})}
		</fieldset>
	);
}
