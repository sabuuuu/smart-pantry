import {
	ClockAlert,
	Package,
	ShoppingBag,
	ShoppingCart,
	Sparkles,
	UserPlus,
	UtensilsCrossed,
} from "lucide-react";
import { useTranslation } from "~/shared/i18n";
import { cn } from "~/shared/lib/utils";
import { Badge } from "~/shared/ui/badge";
import { Button } from "~/shared/ui/button";

export const HOUSEHOLD_VIEWS = [
	"tonight",
	"pantry",
	"consume",
	"recipes",
	"shopping",
	"shop",
	"invite",
] as const;

export type HouseholdView = (typeof HOUSEHOLD_VIEWS)[number];

export function isHouseholdView(value: unknown): value is HouseholdView {
	return (
		typeof value === "string" &&
		HOUSEHOLD_VIEWS.some((candidate) => candidate === value)
	);
}

const PRIMARY_TABS = [
	{ view: "tonight", icon: Sparkles, labelKey: "recipe.tonightTitle" },
	{ view: "pantry", icon: Package, labelKey: "pantry.shortTitle" },
	{ view: "consume", icon: ClockAlert, labelKey: "pantry.consumeShortTitle" },
	{ view: "shopping", icon: ShoppingCart, labelKey: "shopping.shortTitle" },
	{ view: "recipes", icon: UtensilsCrossed, labelKey: "recipe.title" },
] as const;

const DESKTOP_TABS = [
	{ view: "tonight", icon: Sparkles, labelKey: "recipe.tonightTitle" },
	{ view: "pantry", icon: Package, labelKey: "pantry.title" },
	{ view: "consume", icon: ClockAlert, labelKey: "pantry.consumeTitle" },
	{ view: "recipes", icon: UtensilsCrossed, labelKey: "recipe.title" },
	{ view: "shopping", icon: ShoppingCart, labelKey: "shopping.title" },
	{ view: "shop", icon: ShoppingBag, labelKey: "pantry.shopMode" },
	{ view: "invite", icon: UserPlus, labelKey: "household.invite" },
] as const;

export type HouseholdNavProps = {
	view: HouseholdView;
	urgentCount: number;
	onSelectView: (next: HouseholdView) => void;
};

/**
 * Desktop segmented tab strip shown inline with the household heading.
 */
export function HouseholdDesktopTabs({
	view,
	urgentCount,
	onSelectView,
	className,
}: HouseholdNavProps & { className?: string }) {
	const { t } = useTranslation();

	return (
		<div
			className={cn(
				"hidden md:flex items-center gap-1 p-1 bg-surface-sunken squircle squircle-m18 overflow-x-auto max-w-full",
				className,
			)}
		>
			{DESKTOP_TABS.map(({ view: tabView, icon: Icon, labelKey }) => (
				<Button
					key={tabView}
					variant={view === tabView ? "default" : "ghost"}
					size="sm"
					className="h-8 px-3 text-xs font-medium gap-1.5 shrink-0"
					onClick={() => onSelectView(tabView)}
				>
					<Icon className="size-3.5" aria-hidden="true" />
					<span>{t(labelKey)}</span>
					{tabView === "consume" && urgentCount > 0 ? (
						<Badge
							tone="expired"
							className="px-1.5 py-0 text-[0.625rem] font-bold h-4 leading-none"
						>
							{urgentCount}
						</Badge>
					) : null}
				</Button>
			))}
		</div>
	);
}

/**
 * Secondary views kept one tap away in the mobile page header so the bottom
 * bar can stay focused on the five daily destinations.
 */
export function HouseholdMobileActions({
	view,
	onSelectView,
	className,
}: Omit<HouseholdNavProps, "urgentCount"> & { className?: string }) {
	const { t } = useTranslation();

	return (
		<div className={cn("flex items-center gap-1.5 md:hidden", className)}>
			<Button
				variant={view === "shop" ? "default" : "outline"}
				size="icon"
				className="h-10 w-10 shrink-0"
				aria-label={t("pantry.shopMode")}
				aria-pressed={view === "shop"}
				onClick={() => onSelectView("shop")}
			>
				<ShoppingBag className="size-4.5" aria-hidden="true" />
			</Button>
			<Button
				variant={view === "invite" ? "default" : "outline"}
				size="icon"
				className="h-10 w-10 shrink-0"
				aria-label={t("household.invite")}
				aria-pressed={view === "invite"}
				onClick={() => onSelectView("invite")}
			>
				<UserPlus className="size-4.5" aria-hidden="true" />
			</Button>
		</div>
	);
}

/**
 * Fixed mobile bottom tab bar placed in the thumb zone, cleared above the
 * home indicator via safe-area insets.
 */
export function HouseholdBottomNav({
	view,
	urgentCount,
	onSelectView,
	className,
}: HouseholdNavProps & { className?: string }) {
	const { t } = useTranslation();

	return (
		<nav
			data-bottom-nav=""
			aria-label={t("household.switcherLabel")}
			className={cn(
				"fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface-raised/95 backdrop-blur-md shadow-card md:hidden",
				"px-1.5 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))]",
				className,
			)}
		>
			<div className="mx-auto grid max-w-lg grid-cols-5 gap-0.5">
				{PRIMARY_TABS.map(({ view: tabView, icon: Icon, labelKey }) => {
					const active = view === tabView;
					return (
						<button
							key={tabView}
							type="button"
							aria-current={active ? "page" : undefined}
							onClick={() => onSelectView(tabView)}
							className={cn(
								"tap-spring squircle squircle-m18 relative flex min-h-13 flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-center transition-colors",
								active
									? "bg-brand-muted text-brand font-semibold"
									: "text-content-muted hover:text-content",
							)}
						>
							<span className="relative flex items-center justify-center">
								<Icon
									className={cn("size-5", active && "stroke-[2.25]")}
									aria-hidden="true"
								/>
								{tabView === "consume" && urgentCount > 0 ? (
									<Badge
										tone="expired"
										className="absolute -top-1.5 -right-3 h-4 min-w-4 justify-center px-1 py-0 text-xs font-bold leading-none"
									>
										{urgentCount > 99 ? "99+" : urgentCount}
									</Badge>
								) : null}
							</span>
							<span className="w-full truncate text-xs leading-tight tracking-tight">
								{t(labelKey)}
							</span>
						</button>
					);
				})}
			</div>
		</nav>
	);
}
