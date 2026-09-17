import { createFileRoute, redirect } from "@tanstack/react-router";

/** Pure router: signed out to login, no household to onboarding, else home. */
export const Route = createFileRoute("/")({
	loader: ({ context }) => {
		const { session } = context;
		if (!session) throw redirect({ to: "/login" });

		const target = session.households[0];
		if (!target) throw redirect({ to: "/onboarding" });

		throw redirect({
			to: "/h/$householdId",
			params: { householdId: target.id },
		});
	},
});
