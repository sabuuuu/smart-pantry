import { Check, Package, Plus, RotateCcw } from "lucide-react";
import { useState } from "react";
import {
	type BarcodeLookupResult,
	useAddFromBarcode,
} from "~/features/products";
import { useTranslation } from "~/shared/i18n";
import { Badge } from "~/shared/ui/badge";
import { Button } from "~/shared/ui/button";
import { StatusBadge } from "~/shared/ui/status-badge";
import {
	useAddPantryItem,
	useSetPantryItemStatus,
} from "../queries/use-pantry";

export type ScannerResultCardProps = {
	householdId: string;
	result: BarcodeLookupResult;
	onScanNext: () => void;
	onClose: () => void;
	onCustomProduct: (barcode: string) => void;
};

export function ScannerResultCard({
	householdId,
	result,
	onScanNext,
	onClose,
	onCustomProduct,
}: ScannerResultCardProps) {
	const { t } = useTranslation();
	const [added, setAdded] = useState(false);

	const addFromBarcode = useAddFromBarcode();
	const addPantryItem = useAddPantryItem();
	const setStatus = useSetPantryItemStatus();

	const isPending =
		addFromBarcode.isPending || addPantryItem.isPending || setStatus.isPending;

	if (result.status === "not_found") {
		return (
			<div className="flex flex-col items-center gap-3 p-4 bg-surface-raised border border-line squircle squircle-m3 text-center shadow-soft">
				<p className="text-sm font-medium text-content">
					{t("pantry.scannerNotFound", { barcode: result.barcode })}
				</p>
				<div className="flex items-center gap-2 w-full pt-1">
					<Button
						size="xl"
						className="flex-1 gap-2"
						onClick={() => onCustomProduct(result.barcode)}
					>
						<Plus className="size-4" />
						{t("pantry.createCustomAction")}
					</Button>
					<Button
						variant="secondary"
						size="xl"
						className="gap-2"
						onClick={onScanNext}
					>
						<RotateCcw className="size-4" />
						{t("pantry.scannerScanNext")}
					</Button>
				</div>
			</div>
		);
	}

	const isPantry = result.status === "pantry_item";
	const isCatalog = result.status === "catalog_product";
	const isOff = result.status === "open_food_facts";

	const title = isPantry
		? result.item.productName
		: isCatalog
			? result.product.name
			: result.product.name;

	const brand = isPantry
		? result.item.productBrand
		: isCatalog
			? result.product.brand
			: result.product.brand;

	const imageUrl = isPantry
		? result.item.imageUrl
		: isOff
			? result.product.imageUrl
			: null;

	const handlePrimaryAction = () => {
		if (isPantry) {
			setStatus.mutate(
				{ householdId, itemId: result.item.id, status: "in_stock" },
				{ onSuccess: () => setAdded(true) },
			);
		} else if (isCatalog) {
			addPantryItem.mutate(
				{
					householdId,
					productId: result.product.id,
					barcode: result.barcode,
					location: result.product.defaultLocation ?? "pantry",
				},
				{ onSuccess: () => setAdded(true) },
			);
		} else if (isOff) {
			addFromBarcode.mutate(
				{
					householdId,
					barcode: result.barcode,
					name: result.product.name,
					brand: result.product.brand,
					category: result.product.category,
					imageUrl: result.product.imageUrl,
					kind: result.product.kind,
				},
				{ onSuccess: () => setAdded(true) },
			);
		}
	};

	const showUpdateStock =
		isPantry && (result.item.status === "out" || result.item.status === "low");

	return (
		<div className="flex flex-col gap-3 p-4 bg-surface-raised border border-line squircle squircle-m3 shadow-soft">
			<div className="flex items-start gap-3">
				{imageUrl ? (
					<img
						src={imageUrl}
						alt={title}
						className="size-12 squircle squircle-m18 object-cover border border-line shrink-0"
					/>
				) : (
					<div className="size-12 squircle squircle-m18 bg-surface-sunken flex items-center justify-center shrink-0">
						<Package className="size-6 text-content-subtle" />
					</div>
				)}
				<div className="flex-1 min-w-0">
					<span className="text-xs font-medium text-brand flex items-center gap-1">
						{isPantry ? (
							<>
								<Check className="size-3.5 text-status-have" />
								<span className="text-status-have">
									{t("pantry.scannerFoundPantry")}
								</span>
							</>
						) : isCatalog ? (
							t("pantry.scannerFoundCatalog")
						) : (
							t("pantry.scannerFoundOff")
						)}
					</span>
					<h3 className="text-base font-semibold text-content-strong truncate">
						{title}
					</h3>
					{brand ? (
						<p className="text-xs text-content-muted truncate">{brand}</p>
					) : null}
				</div>
				{isPantry ? (
					<StatusBadge
						status={
							result.item.status === "out"
								? "out"
								: result.item.status === "low"
									? "low"
									: "in_stock"
						}
					/>
				) : isCatalog && result.product.category ? (
					<Badge tone="brand">{result.product.category}</Badge>
				) : null}
			</div>

			<div className="flex items-center gap-2 pt-1">
				{!added && (showUpdateStock || !isPantry) ? (
					<Button
						size="xl"
						className="flex-1 gap-2"
						loading={isPending}
						onClick={handlePrimaryAction}
					>
						{showUpdateStock ? (
							<Check className="size-4" />
						) : (
							<Plus className="size-4" />
						)}
						{showUpdateStock
							? t("pantry.scannerUpdateStock")
							: t("pantry.scannerAddProduct")}
					</Button>
				) : (
					<Button
						variant="outline"
						size="xl"
						className="flex-1"
						onClick={onClose}
					>
						{t("pantry.close")}
					</Button>
				)}
				<Button
					variant="secondary"
					size="xl"
					className="gap-2"
					onClick={onScanNext}
				>
					<RotateCcw className="size-4" />
					{t("pantry.scannerScanNext")}
				</Button>
			</div>
		</div>
	);
}
