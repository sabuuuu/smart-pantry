import tailwindcss from "@tailwindcss/vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

const publicOutDir = process.env.VERCEL
	? ".vercel/output/static"
	: ".output/public";

const config = defineConfig({
	resolve: { tsconfigPaths: true },
	plugins: [
		devtools(),
		nitro(),
		tailwindcss(),
		tanstackStart(),
		viteReact(),
		VitePWA({
			// Nitro emits static assets to `.vercel/output/static` on Vercel and
			// `.output/public` elsewhere. Hardcoding `.output/public` left `sw.js`
			// 404ing on Vercel while `manifest.webmanifest` returned 200.
			outDir: publicOutDir,
			registerType: "autoUpdate",
			// TanStack Start renders the document at request time, so there is no
			// static index.html for vite-plugin-pwa to inject a registration into.
			// We register the worker ourselves from the client entry instead.
			injectRegister: null,
			// Icons in public/ are already matched by globPatterns below; without
			// this, workbox precaches every icon twice.
			includeManifestIcons: false,
			manifest: {
				id: "/",
				name: "Smart Pantry",
				short_name: "Pantry",
				description: "Household inventory & recipe readiness",
				theme_color: "#F0E7D5",
				background_color: "#F0E7D5",
				display: "standalone",
				orientation: "portrait",
				scope: "/",
				start_url: "/",
				categories: ["food", "lifestyle", "utilities"],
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
				cleanupOutdatedCaches: true,
				// No static HTML is emitted, so there is nothing to fall back to:
				// createHandlerBoundToURL("/") would throw non-precached-url.
				// Documents are served network-first and cached as they are visited.
				navigateFallback: null,
				runtimeCaching: [
					{
						urlPattern: ({ request, url }) =>
							request.mode === "navigate" &&
							!url.pathname.startsWith("/api/") &&
							!url.pathname.startsWith("/auth/"),
						handler: "NetworkFirst",
						options: {
							cacheName: "smart-pantry-documents",
							networkTimeoutSeconds: 3,
							expiration: { maxEntries: 32, maxAgeSeconds: 7 * 24 * 60 * 60 },
						},
					},
					{
						urlPattern: ({ url }) =>
							url.origin === "https://fonts.googleapis.com",
						handler: "StaleWhileRevalidate",
						options: {
							cacheName: "smart-pantry-font-styles",
							expiration: { maxEntries: 8, maxAgeSeconds: 30 * 24 * 60 * 60 },
						},
					},
					{
						urlPattern: ({ url }) => url.origin === "https://fonts.gstatic.com",
						handler: "CacheFirst",
						options: {
							cacheName: "smart-pantry-font-files",
							cacheableResponse: { statuses: [0, 200] },
							expiration: {
								maxEntries: 16,
								maxAgeSeconds: 365 * 24 * 60 * 60,
							},
						},
					},
				],
			},
		}),
	],
});

export default config;
