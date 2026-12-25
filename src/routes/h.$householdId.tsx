import { useMutation } from "@tanstack/react-query";
import {
	createFileRoute,
	Link,
	redirect,
	useRouter,
} from "@tanstack/react-router";
import {
	Bell,
	ClockAlert,
	CookingPot,
	LogOut,
	Package,
	ShoppingBag,
	ShoppingCart,
	Sparkles,
	UserPlus,
	UtensilsCrossed,
} from "lucide-react";
import { useState } from "react";
import { signOut, updateProfileLocaleFn } from "~/features/auth";
import {
	HouseholdSwitcher,
	InvitePanel,
	NotificationPreferencesModal,
} from "~/features/household";
import {
	ConsumeSoonView,
	InShopSearch,
	PantryList,
	useExpiringPantry,
} from "~/features/pantry";
import { RecipeList, TonightView } from "~/features/recipes";
import { ShoppingListView } from "~/features/shopping";
import { useNotify } from "~/shared/hooks/use-notify";
import { type Locale, useTranslation } from "~/shared/i18n";
import { AppShell } from "~/shared/ui/app-shell";
import { Badge } from "~/shared/ui/badge";
import { Button } from "~/shared/ui/button";
import { LocaleToggle } from "~/shared/ui/locale-toggle";
import { ThemeToggle } from "~/shared/ui/theme-toggle";

const ROLE_KEYS = {
	owner: "household.roleOwner",
	admin: "household.roleAdmin",
	member: "household.roleMember",
} as const;

const HOUSEHOLD_VIEWS = [
	"tonight",
	"pantry",
	"consume",
	"recipes",
	"shopping",
	"shop",
	"invite",
] as const;

type HouseholdView = (typeof HOUSEHOLD_VIEWS)[number];

function isHouseholdView(value: unknown): value is HouseholdView {
	return (
		typeof value === "string" &&
		HOUSEHOLD_VIEWS.some((candidate) => candidate === value)
	);
}

export const Route = createFileRoute("/h/$householdId")({
	validateSearch: (
		search: Record<string, unknown>,
	): { view?: HouseholdView } =>
		isHouseholdView(search.view) ? { view: search.view } : {},
	loader: ({ context, params }) => {
		const { session } = context;
		if (!session) throw redirect({ to: "/login" });

		// Membership is re-verified server-side by every mutation; this only keeps
		// the UI from rendering a household the user cannot act on.
		const member = session.households.some((h) => h.id === params.householdId);
		if (!member) throw redirect({ to: "/onboarding" });

		return { session };
	},
	component: HouseholdPage,
});

function HouseholdPage() {
	const { t } = useTranslation();
	const router = useRouter();
	const navigate = Route.useNavigate();
	const { householdId } = Route.useParams();
	const { view = "tonight" } = Route.useSearch();
	const { session } = Route.useLoaderData();
	const notify = useNotify();

	const setView = (next: HouseholdView) => {
		navigate({
			search: next === "tonight" ? {} : { view: next },
			replace: true,
		});
	};

	const leave = useMutation({
		mutationFn: () => signOut(),
		onSuccess: async () => {
			notify.success("toast.signedOut");
			await router.invalidate();
			router.navigate({ to: "/login" });
		},
		onError: (error) => notify.error(error),
	});

	// The cookie already switched this device; this keeps the digest in step.
	const saveLocale = useMutation({
		mutationFn: (locale: Locale) => updateProfileLocaleFn({ data: { locale } }),
		onError: (error) => notify.error(error),
	});

	const current = session.households.find((h) => h.id === householdId);
	const [notificationsOpen, setNotificationsOpen] = useState(false);

	const expiringQuery = useExpiringPantry(householdId, 3);
	const urgentCount = expiringQuery.data?.length ?? 0;

	return (
		<AppShell
			header={
				<>
					<div className="flex items-center gap-2">
						<Link
							to="/"
							className="flex items-center gap-2 text-navbar-fg transition-opacity hover:opacity-85"
							aria-label={t("app.name")}
						>
							<div className="flex size-8 items-center justify-center squircle squircle-m18 bg-navbar-fg text-navbar-bg shadow-soft">
								<CookingPot className="size-4.5" aria-hidden="true" />
							</div>
						</Link>
						<HouseholdSwitcher
							households={session.households}
							currentId={householdId}
						/>
					</div>
					<div className="ml-auto flex items-center gap-1">
						<Button
							variant="ghost"
							size="icon"
							className="h-9 w-9 text-navbar-muted hover:text-navbar-fg hover:bg-navbar-fg/10"
							aria-label={t("household.notifications")}
							onClick={() => setNotificationsOpen(true)}
						>
							<Bell className="size-4.5" aria-hidden="true" />
						</Button>
						<LocaleToggle
							className="h-9 w-9 text-navbar-muted hover:text-navbar-fg hover:bg-navbar-fg/10"
							onChange={(locale) => saveLocale.mutate(locale)}
						/>
						<ThemeToggle className="h-9 w-9 text-navbar-muted hover:text-navbar-fg hover:bg-navbar-fg/10" />
						<Button
							variant="ghost"
							size="icon"
							className="h-9 w-9 text-navbar-muted hover:text-navbar-fg hover:bg-navbar-fg/10"
							aria-label={t("auth.signOut")}
							loading={leave.isPending}
							onClick={() => leave.mutate()}
						>
							<LogOut className="size-4.5" aria-hidden="true" />
						</Button>
					</div>
				</>
			}
		>
			<div className="flex flex-col gap-6">
				<div className="flex flex-wrap items-center justify-between gap-3">
					<div className="flex items-center gap-3">
						<h1 className="text-display font-bold text-content-strong">
							{current?.name}
						</h1>
						{current ? (
							<Badge tone="brand">{t(ROLE_KEYS[current.role])}</Badge>
						) : null}
					</div>

					{/* View Switcher Tabs */}
					<div className="flex items-center gap-1 p-1 bg-surface-sunken squircle squircle-m18 overflow-x-auto max-w-full">
						<Button
							variant={view === "tonight" ? "default" : "ghost"}
							size="sm"
							className="h-8 px-3 text-xs font-medium gap-1.5 shrink-0"
							onClick={() => setView("tonight")}
						>
							<Sparkles className="size-3.5" />
							<span>{t("recipe.tonightTitle")}</span>
						</Button>
						<Button
							variant={view === "pantry" ? "default" : "ghost"}
							size="sm"
							className="h-8 px-3 text-xs font-medium gap-1.5 shrink-0"
							onClick={() => setView("pantry")}
						>
							<Package className="size-3.5" />
							<span>{t("pantry.title")}</span>
						</Button>
						<Button
							variant={view === "consume" ? "default" : "ghost"}
							size="sm"
							className="h-8 px-3 text-xs font-medium gap-1.5 shrink-0"
							onClick={() => setView("consume")}
						>
							<ClockAlert className="size-3.5" />
							<span>{t("pantry.consumeTitle")}</span>
							{urgentCount > 0 ? (
								<Badge
									tone="expired"
									className="px-1.5 py-0 text-[0.625rem] font-bold h-4 leading-none"
								>
									{urgentCount}
								</Badge>
							) : null}
						</Button>
						<Button
							variant={view === "recipes" ? "default" : "ghost"}
							size="sm"
							className="h-8 px-3 text-xs font-medium gap-1.5 shrink-0"
							onClick={() => setView("recipes")}
						>
							<UtensilsCrossed className="size-3.5" />
							<span>{t("recipe.title")}</span>
						</Button>
						<Button
							variant={view === "shopping" ? "default" : "ghost"}
							size="sm"
							className="h-8 px-3 text-xs font-medium gap-1.5 shrink-0"
							onClick={() => setView("shopping")}
						>
							<ShoppingCart className="size-3.5" />
							<span>{t("shopping.title")}</span>
						</Button>
						<Button
							variant={view === "shop" ? "default" : "ghost"}
							size="sm"
							className="h-8 px-3 text-xs font-medium gap-1.5 shrink-0"
							onClick={() => setView("shop")}
						>
							<ShoppingBag className="size-3.5" />
							<span>{t("pantry.shopMode")}</span>
						</Button>
						<Button
							variant={view === "invite" ? "default" : "ghost"}
							size="sm"
							className="h-8 px-3 text-xs font-medium gap-1.5 shrink-0"
							onClick={() => setView("invite")}
						>
							<UserPlus className="size-3.5" />
							<span>{t("household.invite")}</span>
						</Button>
					</div>
				</div>

				{view === "tonight" ? (
					<TonightView householdId={householdId} />
				) : view === "pantry" ? (
					<PantryList
						householdId={householdId}
						households={session.households}
						onNavigateToConsume={() => setView("consume")}
					/>
				) : view === "consume" ? (
					<ConsumeSoonView
						householdId={householdId}
						onNavigateToTonight={() => setView("tonight")}
					/>
				) : view === "recipes" ? (
					<RecipeList householdId={householdId} />
				) : view === "shopping" ? (
					<ShoppingListView householdId={householdId} />
				) : view === "shop" ? (
					<InShopSearch householdId={householdId} />
				) : (
					<InvitePanel
						householdId={householdId}
						currentRole={current?.role}
						currentUserId={session.userId}
					/>
				)}
			</div>

			<NotificationPreferencesModal
				householdId={householdId}
				open={notificationsOpen}
				onOpenChange={setNotificationsOpen}
			/>
		</AppShell>
	);
}
