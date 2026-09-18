import { Check, Plus } from "lucide-react";
import type { ProductSearchResult } from "~/features/products";
import { useTranslation } from "~/shared/i18n";
import { Badge } from "~/shared/ui/badge";
import { Button } from "~/shared/ui/button";

const LOCATION_KEYS = {
	pantry: "pantry.locationPantry",
	fridge: "pantry.locationFridge",
	freezer: "pantry.locationFreezer",
	counter: "pantry.locationCounter",
} as const;

export type QuickAddItemCardProps = {
	product: ProductSearchResult;
	onAdd: (product: ProductSearchResult) => void;
	isPending: boolean;
	isAdded: boolean;
};

export function QuickAddItemCard({
	product,
	onAdd,
	isPending,
	isAdded,
}: QuickAddItemCardProps) {
	const { t } = useTranslation();

	const locationKey = product.defaultLocation
		? LOCATION_KEYS[product.defaultLocation]
		: undefined;

	return (
		<div className="flex items-center justify-between gap-3 p-3 bg-surface-raised squircle squircle-m3 border border-line/30 transition-all hover:border-line/60">
			<div className="flex flex-col gap-0.5 min-w-0">
				<div className="flex items-center gap-2">
					<span className="font-semibold text-content-strong text-sm truncate">
						{product.name}
					</span>
					{product.isStaple ? (
						<Badge tone="brand" className="text-[10px] py-0 px-1.5 h-4">
							★
						</Badge>
					) : null}
				</div>

				<div className="flex items-center gap-1.5 text-xs text-content-muted">
					{product.brand ? (
						<span className="font-medium text-content">{product.brand}</span>
					) : null}
					{product.brand && locationKey ? <span>•</span> : null}
					{locationKey ? <span>{t(locationKey)}</span> : null}
					{product.matchedAlias ? (
						<>
							<span>•</span>
							<span className="italic text-content-subtle truncate">
								"{product.matchedAlias}"
							</span>
						</>
					) : null}
				</div>
			</div>

			<Button
				variant={isAdded ? "secondary" : "default"}
				size="sm"
				disabled={isPending}
				className="shrink-0 h-9 px-3 gap-1.5 transition-colors"
				onClick={() => onAdd(product)}
			>
				{isAdded ? (
					<>
						<Check className="size-4 text-status-have" aria-hidden="true" />
						<span className="text-xs font-medium">
							{t("pantry.addedToPantry")}
						</span>
					</>
				) : (
					<>
						<Plus className="size-4" aria-hidden="true" />
						<span className="text-xs font-medium">{t("pantry.add")}</span>
					</>
				)}
			</Button>
		</div>
	);
}
