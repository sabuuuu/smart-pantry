import { Check, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { type FormEvent, useState } from "react";
import { useTranslation } from "~/shared/i18n";
import { cn } from "~/shared/lib/utils";
import { Badge } from "~/shared/ui/badge";
import { Button } from "~/shared/ui/button";
import { EmptyState } from "~/shared/ui/empty-state";
import { Input } from "~/shared/ui/input";
import {
	useAddCustomShoppingItem,
	useClearCheckedShoppingItems,
	useShoppingItems,
	useToggleShoppingItem,
} from "../queries/use-shopping";
import type { ShoppingItemWithProduct } from "../types";

export type ShoppingListViewProps = {
	householdId: string;
	className?: string;
};

export function ShoppingListView({
	householdId,
	className,
}: ShoppingListViewProps) {
	const { t } = useTranslation();
	const [newLabel, setNewLabel] = useState("");

	const { data: items = [], isLoading } = useShoppingItems(householdId);
	const addItem = useAddCustomShoppingItem();
	const toggleItem = useToggleShoppingItem();
	const clearChecked = useClearCheckedShoppingItems();

	const handleAdd = (e: FormEvent) => {
		e.preventDefault();
		const trimmed = newLabel.trim();
		if (!trimmed) return;

		addItem.mutate(
			{ householdId, label: trimmed },
			{
				onSuccess: () => {
					setNewLabel("");
				},
			},
		);
	};

	const toBuyItems = items.filter(
		(item: ShoppingItemWithProduct) => !item.isChecked,
	);
	const completedItems = items.filter(
		(item: ShoppingItemWithProduct) => item.isChecked,
	);

	return (
		<div className={cn("flex flex-col gap-6", className)}>
			{/* Header & Quick Add */}
			<div className="flex flex-col gap-3">
				<div className="flex flex-col">
					<h2 className="text-xl font-bold tracking-tight text-content-strong">
						{t("shopping.title")}
					</h2>
					<p className="text-sm text-content-muted">{t("shopping.subtitle")}</p>
				</div>

				<form onSubmit={handleAdd} className="flex items-center gap-2">
					<Input
						value={newLabel}
						onChange={(e) => setNewLabel(e.target.value)}
						placeholder={t("shopping.addItemPlaceholder")}
						className="h-12 flex-1 bg-surface-raised shadow-xs"
					/>
					<Button
						type="submit"
						disabled={!newLabel.trim() || addItem.isPending}
						className="h-12 px-4 gap-1.5 shrink-0"
					>
						<Plus className="size-4" />
						<span>{t("shopping.add")}</span>
					</Button>
				</form>
			</div>

			{/* Empty State */}
			{items.length === 0 && !isLoading ? (
				<EmptyState
					icon={ShoppingBag}
					title={t("shopping.emptyTitle")}
					body={t("shopping.emptyBody")}
					className="py-12"
				/>
			) : (
				<div className="flex flex-col gap-6">
					{/* To Buy Section */}
					<div className="flex flex-col gap-2">
						<div className="flex items-center justify-between">
							<span className="text-xs font-bold uppercase tracking-wider text-content-muted">
								{t("shopping.toBuy")} ({toBuyItems.length})
							</span>
						</div>

						{toBuyItems.length === 0 ? (
							<p className="text-sm italic text-content-muted py-2">
								{t("recipe.allInStock")}
							</p>
						) : (
							<div className="flex flex-col gap-2">
								{toBuyItems.map((item: ShoppingItemWithProduct) => (
									<ShoppingItemRow
										key={item.id}
										item={item}
										householdId={householdId}
										onToggle={(checked) =>
											toggleItem.mutate({
												householdId,
												itemId: item.id,
												isChecked: checked,
											})
										}
										isPending={toggleItem.isPending}
									/>
								))}
							</div>
						)}
					</div>

					{/* Completed Section */}
					{completedItems.length > 0 ? (
						<div className="flex flex-col gap-2 pt-4 border-t border-border-subtle">
							<div className="flex items-center justify-between">
								<span className="text-xs font-bold uppercase tracking-wider text-content-muted">
									{t("shopping.completed")} ({completedItems.length})
								</span>
								<Button
									variant="ghost"
									size="sm"
									disabled={clearChecked.isPending}
									onClick={() => clearChecked.mutate({ householdId })}
									className="h-8 text-xs text-content-muted hover:text-status-out gap-1.5"
								>
									<Trash2 className="size-3.5" />
									<span>
										{clearChecked.isPending
											? t("shopping.clearing")
											: t("shopping.clearChecked")}
									</span>
								</Button>
							</div>

							<div className="flex flex-col gap-2">
								{completedItems.map((item: ShoppingItemWithProduct) => (
									<ShoppingItemRow
										key={item.id}
										item={item}
										householdId={householdId}
										onToggle={(checked) =>
											toggleItem.mutate({
												householdId,
												itemId: item.id,
												isChecked: checked,
											})
										}
										isPending={toggleItem.isPending}
									/>
								))}
							</div>
						</div>
					) : null}
				</div>
			)}
		</div>
	);
}

function ShoppingItemRow({
	item,
	onToggle,
	isPending,
}: {
	item: ShoppingItemWithProduct;
	householdId: string;
	onToggle: (checked: boolean) => void;
	isPending: boolean;
}) {
	const { t } = useTranslation();
	const displayName = item.productName ?? item.label ?? "";

	return (
		<div
			className={cn(
				"flex items-center justify-between gap-3 p-3 bg-surface-card border border-border-subtle squircle squircle-m18 transition-opacity shadow-soft min-h-12",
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
						"flex size-6 shrink-0 items-center justify-center squircle squircle-m14 border transition-colors",
						item.isChecked
							? "bg-status-have border-status-have text-content-inverted"
							: "border-border-strong bg-surface-card hover:border-brand",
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
					<Badge tone="have" className="text-[11px] py-0.5 px-2">
						{t("shopping.pantryUpdated")}
					</Badge>
				) : item.sourceRecipeTitle ? (
					<Badge
						tone="brand"
						className="text-[11px] py-0.5 px-2 max-w-40 truncate"
					>
						{t("shopping.reasonRecipe", { recipe: item.sourceRecipeTitle })}
					</Badge>
				) : null}
			</div>
		</div>
	);
}
