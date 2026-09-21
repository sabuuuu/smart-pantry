import { createFileRoute, redirect } from "@tanstack/react-router";
import type { Session } from "~/features/household";
import { LandingPage } from "~/features/landing/ui/landing-page";

/**
 * Signed out: the landing page. Signed in: straight to the pantry — someone who
 * already has a household never needs the pitch.
 */
export const Route = createFileRoute("/")({
	validateSearch: (search: Record<string, unknown>): { reason?: string } => {
		const code = search.error_code ?? search.error;
		return typeof code === "string" ? { reason: code } : {};
	},
	loaderDeps: ({ search }) => search,
	loader: ({ context, deps }) => {
		if (deps.reason) {
			throw redirect({ to: "/login", search: { reason: deps.reason } });
		}
		return loadHome(context);
	},
	component: LandingPage,
});

function loadHome(context: { session: Session | null }) {
	const { session } = context;
	if (!session) return;

	const target = session.households[0];
	if (!target) throw redirect({ to: "/onboarding" });

	throw redirect({
		to: "/h/$householdId",
		params: { householdId: target.id },
	});
}
