import { useState } from "react";
import {
	type ProductKind,
	type ProductSearchResult,
	type StorageLocation,
	useCreateCustomProduct,
} from "~/features/products";
import { useTranslation } from "~/shared/i18n";
import { Button } from "~/shared/ui/button";
import { Input } from "~/shared/ui/input";
import { Label } from "~/shared/ui/label";

export type QuickAddCustomFormProps = {
	householdId: string;
	initialName: string;
	onCreated: (product: ProductSearchResult) => void;
	onCancel: () => void;
};

export function QuickAddCustomForm({
	householdId,
	initialName,
	onCreated,
	onCancel,
}: QuickAddCustomFormProps) {
	const { t } = useTranslation();
	const [name, setName] = useState(initialName);
	const [brand, setBrand] = useState("");
	const [kind, setKind] = useState<ProductKind>("food");
	const [location, setLocation] = useState<StorageLocation>("pantry");

	const createMutation = useCreateCustomProduct();

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		const trimmed = name.trim();
		if (!trimmed) return;

		createMutation.mutate(
			{
				householdId,
				name: trimmed,
				brand: brand.trim() || undefined,
				kind,
				defaultLocation: location,
			},
			{
				onSuccess: (product) => {
					onCreated(product);
				},
			},
		);
	};

	return (
		<form onSubmit={handleSubmit} className="flex flex-col gap-4 py-2">
			<div className="flex flex-col gap-1.5">
				<Label htmlFor="custom-product-name">
					{t("pantry.customProductName")}
				</Label>
				<Input
					id="custom-product-name"
					value={name}
					onChange={(e) => setName(e.target.value)}
					required
					autoFocus
				/>
			</div>

			<div className="flex flex-col gap-1.5">
				<Label htmlFor="custom-product-brand">
					{t("pantry.customProductBrand")}
				</Label>
				<Input
					id="custom-product-brand"
					value={brand}
					onChange={(e) => setBrand(e.target.value)}
				/>
			</div>

			<div className="grid grid-cols-2 gap-3">
				<div className="flex flex-col gap-1.5">
					<Label htmlFor="custom-product-kind">
						{t("pantry.customProductKind")}
					</Label>
					<select
						id="custom-product-kind"
						value={kind}
						onChange={(e) => setKind(e.target.value as ProductKind)}
						className="h-11 px-3 bg-surface-raised squircle squircle-m18 border border-input text-content text-sm focus-visible:outline-2 focus-visible:outline-primary"
					>
						<option value="food">{t("pantry.filterFood")}</option>
						<option value="cleaning">{t("pantry.filterCleaning")}</option>
						<option value="hygiene">{t("pantry.filterHygiene")}</option>
					</select>
				</div>

				<div className="flex flex-col gap-1.5">
					<Label htmlFor="custom-product-location">
						{t("pantry.customProductLocation")}
					</Label>
					<select
						id="custom-product-location"
						value={location}
						onChange={(e) => setLocation(e.target.value as StorageLocation)}
						className="h-11 px-3 bg-surface-raised squircle squircle-m18 border border-input text-content text-sm focus-visible:outline-2 focus-visible:outline-primary"
					>
						<option value="pantry">{t("pantry.locationPantry")}</option>
						<option value="fridge">{t("pantry.locationFridge")}</option>
						<option value="freezer">{t("pantry.locationFreezer")}</option>
						<option value="counter">{t("pantry.locationCounter")}</option>
					</select>
				</div>
			</div>

			<div className="flex items-center justify-end gap-2 pt-2">
				<Button
					type="button"
					variant="ghost"
					onClick={onCancel}
					disabled={createMutation.isPending}
				>
					{t("pantry.close")}
				</Button>
				<Button
					type="submit"
					disabled={!name.trim() || createMutation.isPending}
				>
					{t("pantry.customProductSubmit")}
				</Button>
			</div>
		</form>
	);
}
