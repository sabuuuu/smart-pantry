import { Plus, Trash2 } from "lucide-react";
import { useTranslation } from "~/shared/i18n";
import { cn } from "~/shared/lib/utils";
import { Button } from "~/shared/ui/button";
import { Input } from "~/shared/ui/input";
import { Label } from "~/shared/ui/label";

export type IngredientDraft = {
	id: string;
	name: string;
	quantity: string;
	unit: string;
	optional: boolean;
	productId?: string | null;
};

export function emptyIngredient(): IngredientDraft {
	return {
		id: crypto.randomUUID(),
		name: "",
		quantity: "",
		unit: "",
		optional: false,
	};
}

/**
 * One row per ingredient, each field in its own column.
 *
 * Replaces a "one per line" textarea. Free typing put the burden of formatting
 * on the person entering a recipe at the end of a day, and threw the quantity
 * away — `recipeIngredients` has had `quantity`, `unit` and `optional` columns
 * all along, and the blob never filled them.
 */
export function IngredientRows({
	rows,
	onChange,
}: {
	rows: IngredientDraft[];
	onChange: (rows: IngredientDraft[]) => void;
}) {
	const { t } = useTranslation();

	const update = (id: string, patch: Partial<IngredientDraft>) =>
		onChange(rows.map((row) => (row.id === id ? { ...row, ...patch } : row)));

	const remove = (id: string) => {
		const next = rows.filter((row) => row.id !== id);
		// Never leave the list empty — an empty form with no row looks broken.
		onChange(next.length > 0 ? next : [emptyIngredient()]);
	};

	const addRow = () => onChange([...rows, emptyIngredient()]);

	return (
		<div className="flex flex-col gap-2">
			<div className="flex flex-col gap-0.5">
				<Label className="text-content-strong">
					{t("recipe.ingredientsLabel")} *
				</Label>
				<p className="text-xs text-content-muted">
					{t("recipe.ingredientsHint")}
				</p>
			</div>

			{/* Column headers, desktop only — on mobile each field carries its own
			    placeholder and the grid stacks. */}
			<div className="hidden gap-2 px-1 sm:grid sm:grid-cols-[5rem_5rem_1fr_auto]">
				<span className="text-xs font-medium text-content-subtle">
					{t("recipe.ingredientQuantity")}
				</span>
				<span className="text-xs font-medium text-content-subtle">
					{t("recipe.ingredientUnit")}
				</span>
				<span className="text-xs font-medium text-content-subtle">
					{t("recipe.ingredientName")}
				</span>
				<span className="sr-only">{t("recipe.removeIngredientRow")}</span>
			</div>

			<ul className="flex flex-col gap-2">
				{rows.map((row, index) => (
					<li
						key={row.id}
						className="grid grid-cols-[4.5rem_4.5rem_1fr_auto] gap-2"
					>
						<Input
							value={row.quantity}
							onChange={(e) => update(row.id, { quantity: e.target.value })}
							placeholder={t("recipe.ingredientQuantityPlaceholder")}
							inputMode="decimal"
							aria-label={`${t("recipe.ingredientQuantity")} ${index + 1}`}
							className="px-3 text-center"
						/>
						<Input
							value={row.unit}
							onChange={(e) => update(row.id, { unit: e.target.value })}
							placeholder={t("recipe.ingredientUnitPlaceholder")}
							aria-label={`${t("recipe.ingredientUnit")} ${index + 1}`}
							className="px-3 text-center"
						/>
						<Input
							value={row.name}
							onChange={(e) => update(row.id, { name: e.target.value })}
							placeholder={t("recipe.ingredientNamePlaceholder")}
							aria-label={`${t("recipe.ingredientName")} ${index + 1}`}
							// Enter adds the next row rather than submitting the form —
							// typing a list should not need the mouse.
							onKeyDown={(e) => {
								if (e.key === "Enter") {
									e.preventDefault();
									if (index === rows.length - 1) addRow();
								}
							}}
						/>
						<Button
							type="button"
							variant="ghost"
							size="icon-lg"
							aria-label={`${t("recipe.removeIngredientRow")} ${index + 1}`}
							onClick={() => remove(row.id)}
							className="text-content-subtle hover:text-destructive"
						>
							<Trash2 aria-hidden="true" />
						</Button>
					</li>
				))}
			</ul>

			<div className="flex flex-wrap items-center justify-between gap-2 pt-1">
				<Button type="button" variant="outline" size="sm" onClick={addRow}>
					<Plus aria-hidden="true" />
					{t("recipe.addIngredientRow")}
				</Button>

				<OptionalToggles rows={rows} onToggle={update} />
			</div>
		</div>
	);
}

/**
 * Optional flags live under the rows rather than as a fourth column: marking one
 * is rare, and a checkbox per row would cost more width than it earns.
 */
function OptionalToggles({
	rows,
	onToggle,
}: {
	rows: IngredientDraft[];
	onToggle: (id: string, patch: Partial<IngredientDraft>) => void;
}) {
	const { t } = useTranslation();
	const named = rows.filter((row) => row.name.trim().length > 0);

	if (named.length === 0) return null;

	return (
		<div className="flex flex-wrap items-center gap-1.5">
			<span className="text-xs text-content-subtle">
				{t("recipe.ingredientOptionalHint")}
			</span>
			{named.map((row) => (
				<button
					key={row.id}
					type="button"
					aria-pressed={row.optional}
					onClick={() => onToggle(row.id, { optional: !row.optional })}
					className={cn(
						"squircle squircle-m15 border px-2 py-1 text-xs font-medium transition-colors",
						row.optional
							? "border-brand bg-brand-muted text-brand"
							: "border-line bg-surface text-content-muted hover:border-brand/40",
					)}
				>
					{row.name.trim()}
				</button>
			))}
		</div>
	);
}
