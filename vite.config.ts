import tailwindcss from "@tailwindcss/vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

const config = defineConfig({
	resolve: { tsconfigPaths: true },
	plugins: [
		devtools(),
		nitro(),
		tailwindcss(),
		tanstackStart(),
		viteReact(),
		VitePWA({
			outDir: ".output/public",
			registerType: "autoUpdate",
			// TanStack Start renders the document at request time, so there is no
			// static index.html for vite-plugin-pwa to inject a registration into.
			// We register the worker ourselves from the client entry instead.
			injectRegister: null,
			manifest: {
				name: "Smart Pantry",
				short_name: "Pantry",
				description: "Household inventory & recipe readiness",
				theme_color: "#F0E7D5",
				background_color: "#F0E7D5",
				display: "standalone",
				orientation: "portrait",
				scope: "/",
				start_url: "/",
				icons: [
					{
						src: "/icon-192.png",
						sizes: "192x192",
						type: "image/png",
					},
					{
						src: "/icon-512.png",
						sizes: "512x512",
						type: "image/png",
					},
					{
						src: "/icon-maskable-512.png",
						sizes: "512x512",
						type: "image/png",
						purpose: "maskable",
					},
				],
			},
			workbox: {
				globPatterns: ["**/*.{js,css,ico,png,svg,webp,woff,woff2}"],
				// No static HTML is emitted, so there is nothing to fall back to:
				// createHandlerBoundToURL("/") would throw non-precached-url.
				// Documents are served network-first and cached as they are visited.
				navigateFallback: null,
				runtimeCaching: [
					{
						urlPattern: ({ request }) => request.mode === "navigate",
						handler: "NetworkFirst",
						options: {
							cacheName: "smart-pantry-documents",
							networkTimeoutSeconds: 3,
							expiration: { maxEntries: 32, maxAgeSeconds: 7 * 24 * 60 * 60 },
						},
					},
				],
			},
		}),
	],
});

export default config;
