/**
 * Registers the service worker.
 *
 * `vite-plugin-pwa`'s `injectRegister: "auto"` writes the registration snippet
 * into a built `index.html`. TanStack Start renders the document from
 * `__root.tsx` at request time and emits no static HTML, so nothing was ever
 * installing the worker and the whole offline feature was inert.
 *
 * Registered against `/sw.js` directly rather than through
 * `virtual:pwa-register`, which pulls in `workbox-window` as a peer. The plugin
 * runs with `registerType: "autoUpdate"`, so the worker claims clients and
 * updates itself without the prompting that module exists to provide.
 */
export function registerServiceWorker(): void {
	if (typeof window === "undefined") return;
	if (!import.meta.env.PROD) return;
	if (!("serviceWorker" in navigator)) return;

	const register = () => {
		navigator.serviceWorker
			.register("/sw.js")
			.then((registration) => {
				// Pick up deploys soon after reconnecting from offline use.
				window.addEventListener("online", () => {
					void registration.update();
				});
			})
			.catch((error: unknown) => {
				console.error("Service worker registration failed:", error);
			});
	};

	if (document.readyState === "complete") {
		register();
	} else {
		window.addEventListener("load", register, { once: true });
	}
}
