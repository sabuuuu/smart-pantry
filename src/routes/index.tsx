import { createFileRoute, redirect } from "@tanstack/react-router";
import { LandingPage } from "~/features/landing/ui/landing-page";

/**
 * Signed out: the landing page. Signed in: straight to the pantry — someone who
 * already has a household never needs the pitch.
 */
export const Route = createFileRoute("/")({
	loader: ({ context }) => {
		const { session } = context;
		if (!session) return;

		const target = session.households[0];
		if (!target) throw redirect({ to: "/onboarding" });

		throw redirect({
			to: "/h/$householdId",
			params: { householdId: target.id },
		});
	},
	component: LandingPage,
});
