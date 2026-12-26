import { useMutation } from "@tanstack/react-query";
import {
	createFileRoute,
	Link,
	redirect,
	useRouter,
} from "@tanstack/react-router";
import { Bell, CookingPot, LogOut } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { signOut, updateProfileLocaleFn } from "~/features/auth";
import {
	HouseholdBottomNav,
	HouseholdDesktopTabs,
	HouseholdMobileActions,
	HouseholdSwitcher,
	type HouseholdView,
	InvitePanel,
	isHouseholdView,
	NotificationPreferencesModal,
} from "~/features/household";
import {
	ConsumeSoonView,
	InShopSearch,
	type PantryItemDetail,
	PantryList,
	useExpiringPantry,
} from "~/features/pantry";
import { RecipeList, TonightView } from "~/features/recipes";
import {
	ShoppingListView,
	useAddCustomShoppingItem,
	useAddMissingForRecipes,
} from "~/features/shopping";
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
	const addShoppingItem = useAddCustomShoppingItem();
	const addMissingForRecipes = useAddMissingForRecipes();

	const handleItemMarkedOut = (item: PantryItemDetail) => {
		toast(
			(instance) => (
				<div className="flex items-center gap-3">
					<span className="text-sm font-medium">{t("toast.markedOut")}</span>
					<Button
						size="sm"
						variant="secondary"
						className="h-8 shrink-0 px-2.5 text-xs font-semibold"
						onClick={() => {
							toast.dismiss(instance.id);
							addShoppingItem.mutate({
								householdId,
								label: item.productName,
								productId: item.productId,
							});
						}}
					>
						{t("pantry.addToShoppingAction")}
					</Button>
				</div>
			),
			{ duration: 6000 },
		);
	};

	return (
		<AppShell
			className="pb-28 md:pb-6"
			header={
				<>
					<div className="flex min-w-0 items-center gap-2">
						<Link
							to="/"
							className="flex shrink-0 items-center gap-2 text-navbar-fg transition-opacity hover:opacity-85"
							aria-label={t("app.name")}
						>
							<div className="flex size-8 items-center justify-center squircle squircle-m18 bg-navbar-fg text-navbar-bg shadow-soft">
								<CookingPot className="size-4.5" aria-hidden="true" />
							</div>
						</Link>
						<HouseholdSwitcher
							households={session.households}
							currentId={householdId}
							className="min-w-0 max-w-36 sm:max-w-none"
						/>
					</div>
					<div className="ml-auto flex shrink-0 items-center gap-0.5 sm:gap-1">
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
			<div className="flex flex-col gap-5 sm:gap-6">
				<div className="flex items-center justify-between gap-3 md:flex-wrap">
					<div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
						<h1 className="truncate text-2xl font-bold text-content-strong sm:text-display">
							{current?.name}
						</h1>
						{current ? (
							<Badge tone="brand" className="shrink-0">
								{t(ROLE_KEYS[current.role])}
							</Badge>
						) : null}
					</div>

					<HouseholdMobileActions view={view} onSelectView={setView} />
					<HouseholdDesktopTabs
						view={view}
						urgentCount={urgentCount}
						onSelectView={setView}
					/>
				</div>

				{view === "tonight" ? (
					<TonightView
						householdId={householdId}
						onAddWeekMissing={(recipeIds) =>
							addMissingForRecipes.mutate({ householdId, recipeIds })
						}
						isAddingWeekMissing={addMissingForRecipes.isPending}
					/>
				) : view === "pantry" ? (
					<PantryList
						householdId={householdId}
						households={session.households}
						onNavigateToConsume={() => setView("consume")}
						onItemMarkedOut={handleItemMarkedOut}
					/>
				) : view === "consume" ? (
					<ConsumeSoonView
						householdId={householdId}
						onNavigateToTonight={() => setView("tonight")}
						onItemMarkedOut={handleItemMarkedOut}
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

			<HouseholdBottomNav
				view={view}
				urgentCount={urgentCount}
				onSelectView={setView}
			/>

			<NotificationPreferencesModal
				householdId={householdId}
				open={notificationsOpen}
				onOpenChange={setNotificationsOpen}
			/>
		</AppShell>
	);
}
