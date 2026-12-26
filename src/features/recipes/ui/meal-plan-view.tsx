import {
	CalendarDays,
	Clock,
	Plus,
	ShoppingCart,
	Sparkles,
	X,
} from "lucide-react";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useTranslation } from "~/shared/i18n";
import { Button } from "~/shared/ui/button";
import { ResponsiveModal } from "~/shared/ui/responsive-modal";
import {
	useAddMealPlan,
	useFillWeekPlan,
	useMealPlans,
	useRemoveMealPlan,
} from "../queries/use-meal-plans";
import { useRecipes } from "../queries/use-recipes";
import { getWeekDates } from "../services/week-dates";

function formatDayLabel(isoDate: string, locale: string): string {
	const [y, m, d] = isoDate.split("-").map(Number);
	const dt = new Date(Date.UTC(y ?? 2026, (m ?? 1) - 1, d ?? 1));
	return new Intl.DateTimeFormat(locale, {
		weekday: "short",
		day: "numeric",
		month: "short",
		timeZone: "UTC",
	}).format(dt);
}

export type MealPlanViewProps = {
	householdId: string;
	onAddWeekMissing?: (recipeIds: string[]) => void;
	isAddingMissing?: boolean;
};

export function MealPlanView({
	householdId,
	onAddWeekMissing,
	isAddingMissing = false,
}: MealPlanViewProps) {
	const { t, locale } = useTranslation();
	const weekDates = useMemo(() => getWeekDates(), []);
	const startDate = weekDates[0] ?? "";
	const endDate = weekDates[weekDates.length - 1] ?? "";

	const { data: entries = [], isLoading } = useMealPlans(
		householdId,
		startDate,
		endDate,
	);
	const { data: recipes = [] } = useRecipes(householdId);
	const addPlan = useAddMealPlan();
	const removePlan = useRemoveMealPlan();
	const fillWeek = useFillWeekPlan();

	const handleFillWeek = () => {
		fillWeek.mutate(
			{ householdId, weekDates, locale },
			{
				onSuccess: (res) => {
					if (!res.ok) {
						if (res.errorCode === "week_full") {
							toast(t("recipe.fillWeekFull"));
						} else if (res.errorCode === "no_recipes") {
							toast(t("recipe.mealPlanNoRecipes"));
						} else {
							toast.error(t("recipe.fillWeekError"));
						}
						return;
					}
					toast.success(
						t("recipe.fillWeekApplied", { count: String(res.addedCount) }),
					);
				},
				onError: () => toast.error(t("recipe.fillWeekError")),
			},
		);
	};

	const [pickingDate, setPickingDate] = useState<string | null>(null);

	const entriesByDate = useMemo(() => {
		const map = new Map<string, typeof entries>();
		for (const date of weekDates) map.set(date, []);
		for (const entry of entries) {
			const bucket = map.get(entry.plannedDate) ?? [];
			bucket.push(entry);
			map.set(entry.plannedDate, bucket);
		}
		return map;
	}, [entries, weekDates]);

	const uniqueRecipeIds = useMemo(
		() => [...new Set(entries.map((e) => e.recipeId))],
		[entries],
	);

	return (
		<div className="flex flex-col gap-4">
			<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
				<div className="flex flex-col">
					<div className="flex items-center gap-2">
						<CalendarDays className="size-4.5 text-brand" aria-hidden="true" />
						<h3 className="text-base font-bold text-content-strong">
							{t("recipe.mealPlanTitle")}
						</h3>
					</div>
					<p className="text-xs text-content-muted">
						{t("recipe.mealPlanSubtitle")}
					</p>
				</div>

				<div className="flex flex-wrap items-center gap-2">
					{recipes.length > 0 ? (
						<Button
							size="sm"
							variant="secondary"
							className="h-10 gap-1.5 sm:h-9"
							loading={fillWeek.isPending}
							onClick={handleFillWeek}
						>
							<Sparkles className="size-4" aria-hidden="true" />
							<span>
								{fillWeek.isPending
									? t("recipe.fillWeekRunning")
									: t("recipe.fillWeekAction")}
							</span>
						</Button>
					) : null}
					{onAddWeekMissing && uniqueRecipeIds.length > 0 ? (
						<Button
							size="sm"
							className="h-10 gap-1.5 sm:h-9"
							loading={isAddingMissing}
							onClick={() => onAddWeekMissing(uniqueRecipeIds)}
						>
							<ShoppingCart className="size-4" aria-hidden="true" />
							<span>{t("recipe.mealPlanAddMissing")}</span>
						</Button>
					) : null}
				</div>
			</div>

			{isLoading ? (
				<div className="flex flex-col gap-2.5">
					{[1, 2, 3].map((n) => (
						<div
							key={n}
							className="h-16 bg-surface-sunken squircle squircle-m3 animate-pulse"
						/>
					))}
				</div>
			) : (
				<div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
					{weekDates.map((date, idx) => {
						const dayEntries = entriesByDate.get(date) ?? [];
						const dayLabel = formatDayLabel(date, locale);
						return (
							<div
								key={date}
								className="flex flex-col gap-2 border border-line/60 bg-surface-raised p-3.5 shadow-soft squircle squircle-m3"
							>
								<div className="flex items-center justify-between gap-2">
									<div className="flex items-center gap-2">
										<span className="text-sm font-bold text-content-strong capitalize">
											{dayLabel}
										</span>
										{idx === 0 ? (
											<span className="bg-brand-muted px-2 py-0.5 text-xs font-semibold text-brand squircle squircle-m18">
												{t("recipe.mealPlanToday")}
											</span>
										) : null}
									</div>
									<Button
										type="button"
										variant="ghost"
										size="sm"
										className="h-8 gap-1 px-2 text-xs text-brand hover:bg-brand-muted"
										onClick={() => setPickingDate(date)}
									>
										<Plus className="size-3.5" aria-hidden="true" />
										<span>{t("recipe.mealPlanAdd")}</span>
									</Button>
								</div>

								{dayEntries.length === 0 ? (
									<p className="text-xs text-content-subtle">
										{t("recipe.mealPlanEmptyDay")}
									</p>
								) : (
									<ul className="flex flex-col gap-1.5">
										{dayEntries.map((entry) => (
											<li
												key={entry.id}
												className="flex items-center justify-between gap-2 bg-surface-sunken px-2.5 py-2 squircle squircle-m18"
											>
												<div className="flex min-w-0 flex-col">
													<span className="truncate text-sm font-medium text-content-strong">
														{entry.recipeTitle}
													</span>
													{entry.prepMinutes ? (
														<span className="flex items-center gap-1 text-xs text-content-muted">
															<Clock className="size-3" aria-hidden="true" />
															<span>
																{t("recipe.prepMinutes", {
																	count: entry.prepMinutes,
																})}
															</span>
														</span>
													) : null}
												</div>
												<Button
													type="button"
													variant="ghost"
													size="icon"
													aria-label={t("recipe.mealPlanRemove")}
													className="h-8 w-8 shrink-0 text-content-muted hover:text-status-out"
													onClick={() =>
														removePlan.mutate({
															householdId,
															entryId: entry.id,
														})
													}
												>
													<X className="size-3.5" aria-hidden="true" />
												</Button>
											</li>
										))}
									</ul>
								)}
							</div>
						);
					})}
				</div>
			)}

			<ResponsiveModal
				open={Boolean(pickingDate)}
				onOpenChange={(open) => {
					if (!open) setPickingDate(null);
				}}
				title={t("recipe.mealPlanPickTitle", {
					date: pickingDate ? formatDayLabel(pickingDate, locale) : "",
				})}
			>
				{recipes.length === 0 ? (
					<p className="py-6 text-center text-sm text-content-muted">
						{t("recipe.mealPlanNoRecipes")}
					</p>
				) : (
					<ul className="flex flex-col gap-2 py-2">
						{recipes.map((recipe) => (
							<li key={recipe.id}>
								<button
									type="button"
									onClick={() => {
										if (!pickingDate) return;
										addPlan.mutate(
											{
												householdId,
												plannedDate: pickingDate,
												recipeId: recipe.id,
											},
											{ onSuccess: () => setPickingDate(null) },
										);
									}}
									className="tap-spring flex w-full items-center justify-between gap-3 border border-line bg-surface-sunken px-3.5 py-3 text-left transition-colors hover:border-brand/40 squircle squircle-m18"
								>
									<span className="truncate text-sm font-semibold text-content-strong">
										{recipe.title}
									</span>
									{recipe.prepMinutes ? (
										<span className="shrink-0 text-xs text-content-muted">
											{t("recipe.prepMinutes", { count: recipe.prepMinutes })}
										</span>
									) : null}
								</button>
							</li>
						))}
					</ul>
				)}
			</ResponsiveModal>
		</div>
	);
}
