import { Check } from "lucide-react";
import { useTranslation } from "~/shared/i18n";
import { cn } from "~/shared/lib/utils";
import { Badge } from "~/shared/ui/badge";
import type { ShoppingItemWithProduct } from "../types";

export function ShoppingItemRow({
	item,
	onToggle,
	isPending,
}: {
	item: ShoppingItemWithProduct;
	onToggle: (checked: boolean) => void;
	isPending: boolean;
}) {
	const { t } = useTranslation();
	const displayName = item.productName ?? item.label ?? "";

	return (
		<div
			className={cn(
				"flex items-center justify-between gap-3 p-3 bg-surface-raised border border-line squircle squircle-m18 transition-opacity shadow-soft min-h-12",
				item.isChecked && "opacity-60 bg-surface-sunken/60",
			)}
		>
			<label className="flex items-center gap-3 cursor-pointer flex-1 min-w-0">
				<input
					type="checkbox"
					checked={item.isChecked}
					disabled={isPending}
					onChange={(e) => onToggle(e.target.checked)}
					className="sr-only"
				/>
				<div
					aria-hidden="true"
					className={cn(
						"flex size-6 shrink-0 items-center justify-center squircle squircle-m15 border transition-colors",
						item.isChecked
							? "bg-status-have border-status-have text-surface-raised"
							: "border-content/25 bg-surface-raised hover:border-brand",
					)}
				>
					{item.isChecked ? <Check className="size-3.5 stroke-[3]" /> : null}
				</div>

				<div className="flex flex-col min-w-0">
					<span
						className={cn(
							"text-sm font-medium text-content-strong truncate",
							item.isChecked && "line-through text-content-muted",
						)}
					>
						{displayName}
					</span>
					{item.productBrand ? (
						<span className="text-xs text-content-muted truncate">
							{item.productBrand}
						</span>
					) : null}
				</div>
			</label>

			<div className="flex items-center gap-2 shrink-0">
				{item.isChecked && item.productId ? (
					<Badge tone="have" className="text-xs py-0.5 px-2">
						{t("shopping.pantryUpdated")}
					</Badge>
				) : item.sourceRecipeTitle ? (
					<Badge
						tone="brand"
						className="max-w-28 truncate px-2 py-0.5 text-xs sm:max-w-40"
					>
						{t("shopping.reasonRecipe", { recipe: item.sourceRecipeTitle })}
					</Badge>
				) : null}
			</div>
		</div>
	);
}
