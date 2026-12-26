import { Sparkles } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import {
	type ProductKind,
	type ProductSearchResult,
	type StorageLocation,
	useCreateCustomProduct,
	useSuggestProductDefaults,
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

type ShelfLifeState = {
	pantry: number | null;
	fridge: number | null;
	freezer: number | null;
	opened: number | null;
};

export function QuickAddCustomForm({
	householdId,
	initialName,
	onCreated,
	onCancel,
}: QuickAddCustomFormProps) {
	const { t, locale } = useTranslation();
	const [name, setName] = useState(initialName);
	const [brand, setBrand] = useState("");
	const [kind, setKind] = useState<ProductKind>("food");
	const [location, setLocation] = useState<StorageLocation>("pantry");
	const [category, setCategory] = useState("");
	const [defaultUnit, setDefaultUnit] = useState("");
	const [shelfLife, setShelfLife] = useState<ShelfLifeState>({
		pantry: null,
		fridge: null,
		freezer: null,
		opened: null,
	});
	const [kindTouched, setKindTouched] = useState(false);
	const [locationTouched, setLocationTouched] = useState(false);

	const createMutation = useCreateCustomProduct();
	const suggestDefaults = useSuggestProductDefaults();

	const handleAutoFill = () => {
		const trimmed = name.trim();
		if (trimmed.length < 2) return;

		suggestDefaults.mutate(
			{
				householdId,
				name: trimmed,
				brand: brand.trim() || undefined,
				locale,
			},
			{
				onSuccess: (res) => {
					if (!res.ok) {
						toast.error(t("pantry.autoFillError"));
						return;
					}
					const d = res.defaults;
					if (!kindTouched) setKind(d.kind);
					if (!locationTouched) setLocation(d.defaultLocation);
					if (!category.trim() && d.category) setCategory(d.category);
					if (!defaultUnit.trim() && d.defaultUnit) {
						setDefaultUnit(d.defaultUnit);
					}
					setShelfLife({
						pantry: d.shelfLifePantry ?? null,
						fridge: d.shelfLifeFridge ?? null,
						freezer: d.shelfLifeFreezer ?? null,
						opened: d.shelfLifeOpened ?? null,
					});
					toast.success(t("pantry.autoFillApplied"));
				},
				onError: () => toast.error(t("pantry.autoFillError")),
			},
		);
	};

	const suggestedDays =
		location === "fridge"
			? shelfLife.fridge
			: location === "freezer"
				? shelfLife.freezer
				: shelfLife.pantry;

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
				category: category.trim() || undefined,
				defaultLocation: location,
				defaultUnit: defaultUnit.trim() || undefined,
				shelfLifePantry: shelfLife.pantry ?? undefined,
				shelfLifeFridge: shelfLife.fridge ?? undefined,
				shelfLifeFreezer: shelfLife.freezer ?? undefined,
				shelfLifeOpened: shelfLife.opened ?? undefined,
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
				/>
			</div>

			<div className="flex items-end gap-2">
				<div className="flex flex-1 flex-col gap-1.5">
					<Label htmlFor="custom-product-brand">
						{t("pantry.customProductBrand")}
					</Label>
					<Input
						id="custom-product-brand"
						value={brand}
						onChange={(e) => setBrand(e.target.value)}
					/>
				</div>
				<Button
					type="button"
					variant="secondary"
					loading={suggestDefaults.isPending}
					disabled={name.trim().length < 2 || suggestDefaults.isPending}
					onClick={handleAutoFill}
					className="h-12 shrink-0 gap-1.5 px-3"
				>
					<Sparkles className="size-4" aria-hidden="true" />
					<span className="text-xs font-semibold">
						{suggestDefaults.isPending
							? t("pantry.autoFillRunning")
							: t("pantry.autoFillDefaults")}
					</span>
				</Button>
			</div>

			<div className="grid grid-cols-2 gap-3">
				<div className="flex flex-col gap-1.5">
					<Label htmlFor="custom-product-kind">
						{t("pantry.customProductKind")}
					</Label>
					<select
						id="custom-product-kind"
						value={kind}
						onChange={(e) => {
							setKindTouched(true);
							setKind(e.target.value as ProductKind);
						}}
						className="h-11 px-3 bg-surface-raised squircle squircle-m18 border border-input text-content text-sm focus-visible:outline-2 focus-visible:outline-primary"
					>
						<option value="food">{t("pantry.filterFood")}</option>
						<option value="drink">{t("pantry.kindDrink")}</option>
						<option value="cleaning">{t("pantry.filterCleaning")}</option>
						<option value="hygiene">{t("pantry.filterHygiene")}</option>
						<option value="household">{t("pantry.kindHousehold")}</option>
						<option value="pet">{t("pantry.kindPet")}</option>
						<option value="other">{t("pantry.kindOther")}</option>
					</select>
				</div>

				<div className="flex flex-col gap-1.5">
					<Label htmlFor="custom-product-location">
						{t("pantry.customProductLocation")}
					</Label>
					<select
						id="custom-product-location"
						value={location}
						onChange={(e) => {
							setLocationTouched(true);
							setLocation(e.target.value as StorageLocation);
						}}
						className="h-11 px-3 bg-surface-raised squircle squircle-m18 border border-input text-content text-sm focus-visible:outline-2 focus-visible:outline-primary"
					>
						<option value="pantry">{t("pantry.locationPantry")}</option>
						<option value="fridge">{t("pantry.locationFridge")}</option>
						<option value="freezer">{t("pantry.locationFreezer")}</option>
						<option value="counter">{t("pantry.locationCounter")}</option>
					</select>
				</div>
			</div>

			<div className="grid grid-cols-2 gap-3">
				<div className="flex flex-col gap-1.5">
					<Label htmlFor="custom-product-category">
						{t("pantry.customProductCategory")}
					</Label>
					<Input
						id="custom-product-category"
						value={category}
						onChange={(e) => setCategory(e.target.value)}
					/>
				</div>
				<div className="flex flex-col gap-1.5">
					<Label htmlFor="custom-product-unit">
						{t("pantry.customProductUnit")}
					</Label>
					<Input
						id="custom-product-unit"
						value={defaultUnit}
						onChange={(e) => setDefaultUnit(e.target.value)}
					/>
				</div>
			</div>

			{suggestedDays ? (
				<p className="text-xs text-content-muted">
					{t("pantry.customShelfLifeHint", { days: String(suggestedDays) })}
				</p>
			) : null}

			<div className="flex items-center justify-end gap-2 pt-2">
				<Button
					type="button"
					variant="ghost"
					onClick={onCancel}
					loading={createMutation.isPending}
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
