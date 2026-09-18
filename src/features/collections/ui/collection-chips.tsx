import { useTranslation } from "~/shared/i18n";
import { cn } from "~/shared/lib/utils";
import type { HouseholdCollection } from "../types";

export type CollectionChipsProps = {
	collections: HouseholdCollection[];
	selectedId?: string;
	onSelect: (collectionId?: string) => void;
	className?: string;
};

export function CollectionChips({
	collections,
	selectedId,
	onSelect,
	className,
}: CollectionChipsProps) {
	const { t } = useTranslation();

	return (
		<div
			role="tablist"
			aria-label={t("pantry.title")}
			className={cn(
				"flex items-center gap-2 overflow-x-auto pb-1 pt-0.5 no-scrollbar",
				className,
			)}
		>
			<button
				type="button"
				role="tab"
				aria-selected={!selectedId}
				className={cn(
					"squircle squircle-m18 inline-flex h-11 shrink-0 items-center px-4 text-sm font-semibold transition-all tap-spring cursor-pointer",
					!selectedId
						? "bg-brand text-brand-content shadow-soft"
						: "bg-surface-sunken text-content-muted hover:bg-surface-raised hover:text-content",
				)}
				onClick={() => onSelect(undefined)}
			>
				{t("pantry.allCollections")}
			</button>

			{collections.map((col) => {
				const isSelected = selectedId === col.id;
				return (
					<button
						key={col.id}
						type="button"
						role="tab"
						aria-selected={isSelected}
						className={cn(
							"squircle squircle-m18 inline-flex h-11 shrink-0 items-center px-4 text-sm font-semibold transition-all tap-spring cursor-pointer",
							isSelected
								? "bg-brand text-brand-content shadow-soft"
								: "bg-surface-sunken text-content-muted hover:bg-surface-raised hover:text-content",
						)}
						onClick={() => onSelect(col.id)}
					>
						{col.name}
					</button>
				);
			})}
		</div>
	);
}
