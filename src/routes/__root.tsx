import { TanStackDevtools } from "@tanstack/react-devtools";
import {
	createRootRouteWithContext,
	HeadContent,
	Scripts,
} from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import type { ReactNode } from "react";
import { getSessionOrNull } from "~/features/household";
import type { RouterContext } from "~/router";
import { DEFAULT_LOCALE, LocaleProvider } from "~/shared/i18n";

import appCss from "../styles/app.css?url";

export const Route = createRootRouteWithContext<RouterContext>()({
	/**
	 * Resolved once here and shared through context, so child loaders do not each
	 * re-fetch it — and so the locale is known before anything renders.
	 */
	beforeLoad: async () => ({ session: await getSessionOrNull() }),
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{ name: "viewport", content: "width=device-width, initial-scale=1" },
			{ title: "Smart Pantry" },
		],
		links: [{ rel: "stylesheet", href: appCss }],
	}),
	shellComponent: RootDocument,
});

function RootDocument({ children }: { children: ReactNode }) {
	const { session } = Route.useRouteContext();
	const locale = session?.locale ?? DEFAULT_LOCALE;

	return (
		<html lang={locale}>
			<head>
				<HeadContent />
			</head>
			<body className="bg-surface text-content">
				<LocaleProvider locale={locale}>{children}</LocaleProvider>
				<TanStackDevtools
					config={{ position: "bottom-right" }}
					plugins={[
						{
							name: "Tanstack Router",
							render: <TanStackRouterDevtoolsPanel />,
						},
					]}
				/>
				<Scripts />
			</body>
		</html>
	);
}
