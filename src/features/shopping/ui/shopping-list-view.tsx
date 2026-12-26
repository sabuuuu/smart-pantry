import { Mic, MicOff, Plus, ShoppingBag, Sparkles, Trash2 } from "lucide-react";
import { type FormEvent, useCallback, useMemo, useState } from "react";
import toast from "react-hot-toast";
import type { StorageLocation } from "~/db/schema/products.ts";
import { useSpeechInput } from "~/shared/hooks/use-speech-input";
import { useTranslation } from "~/shared/i18n";
import { cn } from "~/shared/lib/utils";
import { Button } from "~/shared/ui/button";
import { EmptyState } from "~/shared/ui/empty-state";
import { Input } from "~/shared/ui/input";
import {
	useAddCustomShoppingItem,
	useClearCheckedShoppingItems,
	useParseAndAddShoppingItems,
	useShoppingItems,
	useToggleShoppingItem,
} from "../queries/use-shopping";
import {
	groupShoppingItems,
	type ShoppingGroupMode,
} from "../services/group-shopping";
import type { ShoppingItemWithProduct } from "../types";
import { ShoppingItemRow } from "./shopping-item-row";

const LOCATION_KEYS: Record<
	StorageLocation,
	| "pantry.locationPantry"
	| "pantry.locationFridge"
	| "pantry.locationFreezer"
	| "pantry.locationCounter"
> = {
	pantry: "pantry.locationPantry",
	fridge: "pantry.locationFridge",
	freezer: "pantry.locationFreezer",
	counter: "pantry.locationCounter",
};

const GROUP_MODES: readonly {
	mode: ShoppingGroupMode;
	labelKey:
		| "shopping.groupNone"
		| "shopping.groupLocation"
		| "shopping.groupCategory";
}[] = [
	{ mode: "none", labelKey: "shopping.groupNone" },
	{ mode: "location", labelKey: "shopping.groupLocation" },
	{ mode: "category", labelKey: "shopping.groupCategory" },
];

export type ShoppingListViewProps = {
	householdId: string;
	className?: string;
};

export function ShoppingListView({
	householdId,
	className,
}: ShoppingListViewProps) {
	const { t, locale } = useTranslation();
	const [newLabel, setNewLabel] = useState("");
	const [groupMode, setGroupMode] = useState<ShoppingGroupMode>("location");

	const { data: items = [], isLoading } = useShoppingItems(householdId);
	const addItem = useAddCustomShoppingItem();
	const parseItems = useParseAndAddShoppingItems();
	const toggleItem = useToggleShoppingItem();
	const clearChecked = useClearCheckedShoppingItems();

	const onTranscript = useCallback((transcript: string) => {
		setNewLabel((prev) => (prev ? `${prev}, ${transcript}` : transcript));
	}, []);
	const speech = useSpeechInput(locale, onTranscript);

	const handleSmartParse = () => {
		const trimmed = newLabel.trim();
		if (trimmed.length < 2) return;
		parseItems.mutate(
			{ householdId, text: trimmed, locale },
			{
				onSuccess: (res) => {
					if (!res.ok) {
						toast.error(t("shopping.smartParseError"));
						return;
					}
					setNewLabel("");
					toast.success(
						t("shopping.smartParseAdded", { count: String(res.addedCount) }),
					);
				},
				onError: () => toast.error(t("shopping.smartParseError")),
			},
		);
	};

	const handleAdd = (e: FormEvent) => {
		e.preventDefault();
		const trimmed = newLabel.trim();
		if (!trimmed) return;
		addItem.mutate(
			{ householdId, label: trimmed },
			{ onSuccess: () => setNewLabel("") },
		);
	};

	const toBuyItems = useMemo(
		() => items.filter((item: ShoppingItemWithProduct) => !item.isChecked),
		[items],
	);
	const completedItems = useMemo(
		() => items.filter((item: ShoppingItemWithProduct) => item.isChecked),
		[items],
	);
	const groupedToBuy = useMemo(
		() => groupShoppingItems(toBuyItems, groupMode),
		[toBuyItems, groupMode],
	);

	const formatGroupLabel = (key: string, location?: StorageLocation) => {
		if (key === "__other__") return t("shopping.groupOther");
		if (location) return t(LOCATION_KEYS[location]);
		return key.charAt(0).toUpperCase() + key.slice(1);
	};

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

				<form onSubmit={handleAdd} className="flex items-center gap-1.5">
					<Input
						value={newLabel}
						onChange={(e) => setNewLabel(e.target.value)}
						placeholder={t("shopping.smartParsePlaceholder")}
						className="h-12 flex-1 bg-surface-raised shadow-xs"
					/>
					{speech.supported ? (
						<Button
							type="button"
							variant={speech.listening ? "default" : "outline"}
							size="icon"
							aria-label={t("pantry.smartParseVoice")}
							onClick={speech.listening ? speech.stop : speech.start}
							className="h-12 w-12 shrink-0"
						>
							{speech.listening ? (
								<MicOff className="size-4" aria-hidden="true" />
							) : (
								<Mic className="size-4" aria-hidden="true" />
							)}
						</Button>
					) : null}
					<Button
						type="button"
						variant="secondary"
						size="icon"
						aria-label={t("pantry.smartParseAction")}
						loading={parseItems.isPending}
						disabled={newLabel.trim().length < 2 || parseItems.isPending}
						onClick={handleSmartParse}
						className="h-12 w-12 shrink-0"
					>
						<Sparkles className="size-4" aria-hidden="true" />
					</Button>
					<Button
						type="submit"
						disabled={!newLabel.trim() || addItem.isPending}
						className="h-12 px-3.5 gap-1.5 shrink-0"
					>
						<Plus className="size-4" />
						<span className="hidden sm:inline">{t("shopping.add")}</span>
					</Button>
				</form>
			</div>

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
					<div className="flex flex-col gap-3">
						<div className="flex flex-wrap items-center justify-between gap-2">
							<span className="text-xs font-bold uppercase tracking-wider text-content-muted">
								{t("shopping.toBuy")} ({toBuyItems.length})
							</span>

							{toBuyItems.length > 0 ? (
								<div className="flex items-center gap-0.5 bg-surface-sunken p-0.5 squircle squircle-m18">
									{GROUP_MODES.map(({ mode, labelKey }) => (
										<Button
											key={mode}
											type="button"
											size="sm"
											variant={groupMode === mode ? "default" : "ghost"}
											onClick={() => setGroupMode(mode)}
											className="h-8 px-2.5 text-xs font-medium sm:h-7"
										>
											{t(labelKey)}
										</Button>
									))}
								</div>
							) : null}
						</div>

						{toBuyItems.length === 0 ? (
							<p className="text-sm italic text-content-muted py-2">
								{t("recipe.allInStock")}
							</p>
						) : (
							<div className="flex flex-col gap-4">
								{groupedToBuy.map((group) => (
									<div key={group.key} className="flex flex-col gap-2">
										{group.key !== "__all__" ? (
											<span className="px-1 text-xs font-semibold text-content-muted">
												{formatGroupLabel(group.key, group.location)} (
												{group.items.length})
											</span>
										) : null}
										{group.items.map((item) => (
											<ShoppingItemRow
												key={item.id}
												item={item}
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
								))}
							</div>
						)}
					</div>

					{/* Completed Section */}
					{completedItems.length > 0 ? (
						<div className="flex flex-col gap-2 pt-4 border-t border-line">
							<div className="flex items-center justify-between">
								<span className="text-xs font-bold uppercase tracking-wider text-content-muted">
									{t("shopping.completed")} ({completedItems.length})
								</span>
								<Button
									variant="ghost"
									size="sm"
									loading={clearChecked.isPending}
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
								{completedItems.map((item) => (
									<ShoppingItemRow
										key={item.id}
										item={item}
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
