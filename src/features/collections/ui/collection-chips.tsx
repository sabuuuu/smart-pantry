import { Sparkles } from "lucide-react";
import { useRef } from "react";
import { useTranslation } from "~/shared/i18n";
import { cn } from "~/shared/lib/utils";
import type { HouseholdCollection } from "../types";

export type CollectionChipsProps = {
	collections: HouseholdCollection[];
	selectedId?: string;
	onSelect: (collectionId?: string) => void;
	ariaLabel?: string;
	className?: string;
};

export function CollectionChips({
	collections,
	selectedId,
	onSelect,
	ariaLabel,
	className,
}: CollectionChipsProps) {
	const { t } = useTranslation();
	const containerRef = useRef<HTMLDivElement>(null);

	// Mouse drag-to-scroll for desktop, native touch gestures on mobile
	const isDraggingRef = useRef(false);
	const startXRef = useRef(0);
	const scrollLeftRef = useRef(0);
	const hasMovedRef = useRef(false);

	const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
		if (!containerRef.current) return;
		isDraggingRef.current = true;
		hasMovedRef.current = false;
		startXRef.current = e.pageX - containerRef.current.offsetLeft;
		scrollLeftRef.current = containerRef.current.scrollLeft;
	};

	const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
		if (!isDraggingRef.current || !containerRef.current) return;
		e.preventDefault();
		const x = e.pageX - containerRef.current.offsetLeft;
		const walk = (x - startXRef.current) * 1.5;
		if (Math.abs(walk) > 4) {
			hasMovedRef.current = true;
		}
		containerRef.current.scrollLeft = scrollLeftRef.current - walk;
	};

	const handleMouseUpOrLeave = () => {
		isDraggingRef.current = false;
	};

	const handleChipClick = (
		e: React.MouseEvent<HTMLButtonElement>,
		collectionId?: string,
	) => {
		if (hasMovedRef.current) {
			// Suppress click if user was dragging
			hasMovedRef.current = false;
			return;
		}
		onSelect(collectionId);
		// Bring tapped chip into view smoothly
		e.currentTarget.scrollIntoView({
			behavior: "smooth",
			block: "nearest",
			inline: "center",
		});
	};

	return (
		<div
			ref={containerRef}
			role="tablist"
			aria-label={ariaLabel ?? t("pantry.title")}
			onMouseDown={handleMouseDown}
			onMouseMove={handleMouseMove}
			onMouseUp={handleMouseUpOrLeave}
			onMouseLeave={handleMouseUpOrLeave}
			className={cn(
				"flex items-center gap-2 overflow-x-auto pb-1 pt-0.5 no-scrollbar",
				"touch-pan-x overscroll-x-contain snap-x snap-proximity scroll-smooth select-none cursor-grab active:cursor-grabbing",
				className,
			)}
		>
			<button
				type="button"
				role="tab"
				aria-selected={!selectedId}
				className={cn(
					"squircle squircle-m18 inline-flex h-11 shrink-0 snap-start items-center px-4 text-sm font-semibold transition-all tap-spring cursor-pointer",
					!selectedId
						? "bg-brand text-brand-content shadow-soft"
						: "bg-surface-sunken text-content-muted hover:bg-surface-raised hover:text-content",
				)}
				onClick={(e) => handleChipClick(e, undefined)}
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
							"squircle squircle-m18 inline-flex h-11 shrink-0 snap-start items-center gap-1.5 px-4 text-sm font-semibold transition-all tap-spring cursor-pointer",
							isSelected
								? "bg-brand text-brand-content shadow-soft"
								: "bg-surface-sunken text-content-muted hover:bg-surface-raised hover:text-content",
						)}
						onClick={(e) => handleChipClick(e, col.id)}
					>
						{col.filter ? (
							<Sparkles className="size-3.5 shrink-0" aria-hidden="true" />
						) : null}
						<span>{col.name}</span>
					</button>
				);
			})}
		</div>
	);
}
