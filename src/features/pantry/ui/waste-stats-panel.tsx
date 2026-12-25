import { BarChart3, Trash2 } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "~/shared/i18n";
import { cn } from "~/shared/lib/utils";
import { Badge } from "~/shared/ui/badge";
import { Button } from "~/shared/ui/button";
import { Card } from "~/shared/ui/card";
import { useWasteStats } from "../queries/use-waste-stats";

const RANGES = [
	{ days: 7, key: "pantry.wasteRange7" },
	{ days: 30, key: "pantry.wasteRange30" },
	{ days: 90, key: "pantry.wasteRange90" },
] as const;

export type WasteStatsPanelProps = {
	householdId: string;
	className?: string;
};

export function WasteStatsPanel({
	householdId,
	className,
}: WasteStatsPanelProps) {
	const { t, locale } = useTranslation();
	const [days, setDays] = useState<7 | 30 | 90>(30);
	const { data, isLoading } = useWasteStats(householdId, days);

	const maxProductCount = Math.max(
		1,
		...(data?.topWastedProducts.map((p) => p.count) ?? [1]),
	);
	const maxCategoryCount = Math.max(
		1,
		...(data?.wastedByCategory.map((c) => c.count) ?? [1]),
	);

	return (
		<Card
			className={cn(
				"flex flex-col gap-5 border border-line/60 bg-surface-raised p-4 sm:p-5 shadow-soft squircle squircle-m3",
				className,
			)}
		>
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div className="flex flex-col gap-0.5">
					<div className="flex items-center gap-2">
						<BarChart3 className="size-4.5 text-brand" aria-hidden="true" />
						<h3 className="text-base font-bold text-content-strong">
							{t("pantry.wasteTitle")}
						</h3>
					</div>
					<p className="text-xs text-content-muted">
						{t("pantry.wasteSubtitle")}
					</p>
				</div>

				<div className="flex items-center gap-1 bg-surface-sunken p-1 squircle squircle-m18">
					{RANGES.map((range) => (
						<Button
							key={range.days}
							type="button"
							variant={days === range.days ? "default" : "ghost"}
							size="sm"
							onClick={() => setDays(range.days)}
							className="h-8 px-3 text-xs font-medium"
						>
							{t(range.key)}
						</Button>
					))}
				</div>
			</div>

			{isLoading || !data ? (
				<div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
					{[0, 1, 2, 3].map((idx) => (
						<div
							key={idx}
							className="h-18 bg-surface-sunken squircle squircle-m18 animate-pulse"
						/>
					))}
				</div>
			) : (
				<>
					{/* Headline Metrics */}
					<div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
						<MetricTile
							label={t("pantry.wasteStatWasted")}
							value={String(data.wasted)}
							tone={data.wasted > 0 ? "text-status-expired" : undefined}
						/>
						<MetricTile
							label={t("pantry.wasteStatFinished")}
							value={String(data.finished)}
							tone="text-status-have"
						/>
						<MetricTile
							label={t("pantry.wasteStatRate")}
							value={`${data.wasteRatePercent}%`}
							tone={
								data.wasteRatePercent >= 30
									? "text-status-expired"
									: data.wasteRatePercent > 0
										? "text-status-low"
										: "text-status-have"
							}
						/>
						<MetricTile
							label={t("pantry.wasteStatBought")}
							value={String(data.bought)}
						/>
					</div>

					{data.wasted === 0 ? (
						<div className="flex flex-col items-center gap-1.5 rounded-none bg-surface-sunken px-4 py-6 text-center squircle squircle-m18">
							<Trash2
								className="size-5 text-content-subtle"
								aria-hidden="true"
							/>
							<p className="text-sm font-semibold text-content-strong">
								{t("pantry.wasteEmptyTitle")}
							</p>
							<p className="text-xs text-content-muted max-w-sm">
								{t("pantry.wasteEmptyBody")}
							</p>
						</div>
					) : (
						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							{/* Top Wasted Products */}
							<div className="flex flex-col gap-2.5 bg-surface-sunken p-3.5 squircle squircle-m18">
								<h4 className="text-xs font-bold uppercase tracking-wider text-content-muted">
									{t("pantry.wasteTopProducts")}
								</h4>
								<ul className="flex flex-col gap-2">
									{data.topWastedProducts.map((item) => (
										<li key={item.productId} className="flex flex-col gap-1">
											<div className="flex items-center justify-between gap-2 text-xs">
												<span className="truncate font-medium text-content-strong">
													{item.productName}
												</span>
												<span className="shrink-0 font-semibold text-status-expired">
													{t("pantry.wasteCount", {
														count: String(item.count),
													})}
												</span>
											</div>
											<div className="h-1.5 w-full bg-surface-raised rounded-pill overflow-hidden">
												<div
													className="h-full bg-status-expired rounded-pill transition-all"
													style={{
														width: `${Math.round((item.count / maxProductCount) * 100)}%`,
													}}
												/>
											</div>
										</li>
									))}
								</ul>
							</div>

							{/* Top Categories & Recent */}
							<div className="flex flex-col gap-4">
								<div className="flex flex-col gap-2.5 bg-surface-sunken p-3.5 squircle squircle-m18">
									<h4 className="text-xs font-bold uppercase tracking-wider text-content-muted">
										{t("pantry.wasteTopCategories")}
									</h4>
									<ul className="flex flex-col gap-2">
										{data.wastedByCategory.map((cat) => (
											<li
												key={cat.category ?? "other"}
												className="flex flex-col gap-1"
											>
												<div className="flex items-center justify-between gap-2 text-xs">
													<span className="truncate capitalize font-medium text-content-strong">
														{cat.category ?? t("pantry.wasteCategoryOther")}
													</span>
													<span className="shrink-0 font-semibold text-status-low">
														{t("pantry.wasteCount", {
															count: String(cat.count),
														})}
													</span>
												</div>
												<div className="h-1.5 w-full bg-surface-raised rounded-pill overflow-hidden">
													<div
														className="h-full bg-status-low rounded-pill transition-all"
														style={{
															width: `${Math.round((cat.count / maxCategoryCount) * 100)}%`,
														}}
													/>
												</div>
											</li>
										))}
									</ul>
								</div>

								{data.recentWasted.length > 0 ? (
									<div className="flex flex-col gap-2">
										<h4 className="text-xs font-bold uppercase tracking-wider text-content-muted">
											{t("pantry.wasteRecent")}
										</h4>
										<div className="flex flex-wrap gap-1.5">
											{data.recentWasted.slice(0, 6).map((event) => (
												<Badge
													key={event.id}
													tone="expired"
													className="gap-1.5 font-medium normal-case tracking-normal"
												>
													<span>{event.productName}</span>
													<span className="opacity-70">
														{new Intl.DateTimeFormat(locale, {
															month: "short",
															day: "numeric",
														}).format(new Date(event.occurredAt))}
													</span>
												</Badge>
											))}
										</div>
									</div>
								) : null}
							</div>
						</div>
					)}
				</>
			)}
		</Card>
	);
}

function MetricTile({
	label,
	value,
	tone,
}: {
	label: string;
	value: string;
	tone?: string;
}) {
	return (
		<div className="flex flex-col gap-0.5 bg-surface-sunken px-3 py-2.5 squircle squircle-m18">
			<span className="text-xs text-content-muted">{label}</span>
			<span
				className={cn(
					"font-display text-2xl font-bold leading-tight text-content-strong",
					tone,
				)}
			>
				{value}
			</span>
		</div>
	);
}
