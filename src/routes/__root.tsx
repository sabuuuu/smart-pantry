import { TanStackDevtools } from "@tanstack/react-devtools";
import {
	createRootRouteWithContext,
	HeadContent,
	Scripts,
} from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { createIsomorphicFn } from "@tanstack/react-start";
import type { ReactNode } from "react";
import { readLocaleCookie } from "~/features/auth/server";
import { getSessionOrNull } from "~/features/household";
import type { RouterContext } from "~/router";
import { THEME_STORAGE_KEY, useTheme } from "~/shared/hooks/use-theme";
import {
	DEFAULT_LOCALE,
	LocaleProvider,
	parseLocaleCookie,
} from "~/shared/i18n";

import appCss from "../styles/app.css?url";

const THEME_INIT_SCRIPT = `try{var t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});if(t==="dark"||t==="light"){document.documentElement.dataset.theme=t}}catch(e){}`;

/**
 * On the server this is the request's cookie. In the browser it is
 * `document.cookie`, so switching language re-renders without a round trip.
 */
const readChosenLocale = createIsomorphicFn()
	.server(async () => readLocaleCookie())
	.client(async () => parseLocaleCookie(document.cookie));

export const Route = createRootRouteWithContext<RouterContext>()({
	/**
	 * Resolved once here and shared through context, so child loaders do not each
	 * re-fetch it — and so the locale is known before anything renders.
	 */
	beforeLoad: async () => {
		const [session, chosenLocale] = await Promise.all([
			getSessionOrNull(),
			readChosenLocale(),
		]);
		return { session, chosenLocale };
	},
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1, viewport-fit=cover",
			},
			{ title: "Smart Pantry" },
			{ name: "theme-color", content: "#F0E7D5" },
			{ name: "apple-mobile-web-app-capable", content: "yes" },
			{ name: "apple-mobile-web-app-status-bar-style", content: "default" },
			{ name: "apple-mobile-web-app-title", content: "Pantry" },
		],
		links: [
			{ rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
			{ rel: "apple-touch-icon", href: "/icon-maskable-512.png" },
			{ rel: "manifest", href: "/manifest.webmanifest" },
			// preconnect first: an @import in the CSS would queue the font behind
			// the stylesheet parse, and this app is used on bad signal.
			{ rel: "preconnect", href: "https://fonts.googleapis.com" },
			{
				rel: "preconnect",
				href: "https://fonts.gstatic.com",
				crossOrigin: "anonymous",
			},
			{
				rel: "stylesheet",
				href: "https://fonts.googleapis.com/css2?family=Google+Sans:ital,opsz,wght@0,17..18,400..700;1,17..18,400..700&family=Ubuntu:ital,wght@0,300;0,400;0,500;0,700;1,300;1,400;1,500;1,700&display=swap",
			},
			{ rel: "stylesheet", href: appCss },
		],
	}),
	shellComponent: RootDocument,
});

function RootDocument({ children }: { children: ReactNode }) {
	const { session, chosenLocale } = Route.useRouteContext();
	// This browser's choice wins over the profile, like the theme: the toggle
	// is per device.
	const locale = chosenLocale ?? session?.locale ?? DEFAULT_LOCALE;
	// Rendered from the store, not hardcoded: React owns this attribute, so a
	// re-render cannot write the default back over a toggled theme.
	const { theme } = useTheme();

	return (
		// The inline script below sets data-theme before React hydrates; SSR always
		// renders the default, hence suppressHydrationWarning.
		<html lang={locale} data-theme={theme} suppressHydrationWarning>
			<head>
				<HeadContent />
				{/* Runs before first paint, so a dark-mode user never sees an oat flash. */}
				<script
					// biome-ignore lint/security/noDangerouslySetInnerHtml: a static, parameterless literal
					dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }}
				/>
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
