import { Check, CheckCircle2, Clock, Plus } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "~/shared/i18n";
import { cn } from "~/shared/lib/utils";
import { Badge } from "~/shared/ui/badge";
import { Card } from "~/shared/ui/card";

export function TonightPreview() {
	const { t } = useTranslation();
	const [activeTab, setActiveTab] = useState<0 | 1 | 2>(0);
	const [addedToList, setAddedToList] = useState(false);

	const handleAdd = (e: React.MouseEvent) => {
		e.stopPropagation();
		setAddedToList(true);
		setTimeout(() => setAddedToList(false), 3000);
	};

	return (
		<div className="relative flex flex-col gap-3">
			<div className="flex items-center justify-between px-1">
				<p className="flex items-center gap-1.5 font-display text-sm font-bold tracking-wide text-content-muted uppercase">
					<Clock className="size-4 text-brand" aria-hidden="true" />
					{t("landing.previewTitle")}
				</p>
			</div>

			{/* Recipe 1: Ready */}
			<Card
				onClick={() => setActiveTab(0)}
				className={cn(
					"flex cursor-pointer flex-col gap-3 transition-all duration-200",
					activeTab === 0
						? "border-brand/40 shadow-card ring-1 ring-brand/20"
						: "opacity-85 hover:opacity-100 hover:border-line",
				)}
			>
				<div className="flex items-start justify-between gap-3">
					<div className="min-w-0">
						<p className="truncate font-display text-base font-semibold text-content-strong">
							{t("landing.previewRecipe1")}
						</p>
						<p className="mt-0.5 flex items-center gap-1 text-sm text-content-muted">
							<Clock className="size-3.5" />
							{t("landing.previewRecipe1Meta")}
						</p>
					</div>
					<Badge tone="have">{t("landing.previewReady")}</Badge>
				</div>
				<p className="squircle bg-status-have-soft px-3 py-2 text-sm font-medium text-status-have">
					{t("landing.previewRecipe1Note")}
				</p>
			</Card>

			{/* Recipe 2: Missing 2 items with interactive shopping action */}
			<Card
				onClick={() => setActiveTab(1)}
				className={cn(
					"flex cursor-pointer flex-col gap-3 transition-all duration-200",
					activeTab === 1
						? "border-brand/40 shadow-card ring-1 ring-brand/20"
						: "opacity-85 hover:opacity-100 hover:border-line",
				)}
			>
				<div className="flex items-start justify-between gap-3">
					<div className="min-w-0">
						<p className="truncate font-display text-base font-semibold text-content-strong">
							{t("landing.previewRecipe2")}
						</p>
						<p className="mt-0.5 flex items-center gap-1 text-sm text-content-muted">
							<Clock className="size-3.5" />
							{t("landing.previewRecipe2Meta")}
						</p>
					</div>
					<Badge tone="low">{t("landing.previewMissing")}</Badge>
				</div>
				<p className="text-sm text-content-muted">
					{t("landing.previewRecipe2Note")}
				</p>

				<button
					type="button"
					onClick={handleAdd}
					className={cn(
						"tap-spring squircle squircle-m18 flex h-11 w-full items-center justify-center gap-2 px-4 text-sm font-semibold transition-all duration-200",
						addedToList
							? "bg-status-have text-surface-raised shadow-soft"
							: "bg-brand text-brand-content hover:bg-brand/90",
					)}
				>
					{addedToList ? (
						<>
							<CheckCircle2 className="size-4.5" />
							<span>{t("landing.previewAddedSuccess")}</span>
						</>
					) : (
						<>
							<Plus className="size-4" />
							<span>{t("landing.previewAdd")}</span>
						</>
					)}
				</button>
			</Card>

			{/* Recipe 3: Ready */}
			<Card
				onClick={() => setActiveTab(2)}
				className={cn(
					"flex cursor-pointer flex-col gap-3 transition-all duration-200",
					activeTab === 2
						? "border-brand/40 shadow-card ring-1 ring-brand/20"
						: "opacity-85 hover:opacity-100 hover:border-line",
				)}
			>
				<div className="flex items-start justify-between gap-3">
					<div className="min-w-0">
						<p className="truncate font-display text-base font-semibold text-content-strong">
							{t("landing.previewRecipe3")}
						</p>
						<p className="mt-0.5 flex items-center gap-1 text-sm text-content-muted">
							<Clock className="size-3.5" />
							{t("landing.previewRecipe3Meta")}
						</p>
					</div>
					<Badge tone="have">{t("landing.previewReady")}</Badge>
				</div>
				<p className="text-sm text-content-muted">
					{t("landing.previewRecipe3Note")}
				</p>
			</Card>

			{/* Floating in-stock bottom chip */}
			<div className="pointer-events-none absolute -bottom-3 -left-2 z-10 hidden sm:flex items-center gap-1.5 squircle squircle-m18 border border-line bg-surface-raised px-3 py-1.5 text-xs font-medium text-content-strong shadow-card">
				<Check className="size-3.5 text-status-have" />
				<span>{t("landing.floatingInStock")}</span>
			</div>
		</div>
	);
}
