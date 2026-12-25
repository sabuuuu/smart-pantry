import { Toaster as HotToaster } from "react-hot-toast";

/**
 * Mounted once, in `__root`.
 *
 * Styled with `className` rather than react-hot-toast's `style` option, so the
 * colours stay theme tokens and follow dark mode — the design rule forbids
 * inline styles for anything the theme can express.
 *
 * Bottom-right, and lifted clear of the safe-area inset so a toast never sits
 * under a phone's home indicator.
 */
export function Toaster() {
	return (
		<HotToaster
			position="bottom-right"
			gutter={10}
			// Positioning only. Arbitrary Tailwind values are banned, and a safe-area
			// inset is not something the theme expresses — this is the library's own
			// offset API, not styling the theme should own.
			containerStyle={{
				bottom:
					"calc(max(1rem, env(safe-area-inset-bottom)) + var(--bottom-nav-offset, 0px))",
				right: "1rem",
			}}
			toastOptions={{
				duration: 3500,
				className:
					"squircle squircle-m18 !bg-surface-raised !text-content border border-line !shadow-card !max-w-sm !px-4 !py-3 !text-sm !font-medium",
				success: {
					duration: 3000,
					iconTheme: {
						primary: "var(--color-status-have)",
						secondary: "var(--color-surface-raised)",
					},
				},
				error: {
					// Longer: a failure usually needs reading, not glancing.
					duration: 6000,
					className:
						"squircle squircle-m18 !bg-surface-raised !text-content border border-destructive/40 !shadow-card !max-w-sm !px-4 !py-3 !text-sm !font-medium",
					iconTheme: {
						primary: "var(--color-danger)",
						secondary: "var(--color-surface-raised)",
					},
				},
				loading: {
					iconTheme: {
						primary: "var(--color-brand)",
						secondary: "var(--color-surface-sunken)",
					},
				},
			}}
		/>
	);
}
