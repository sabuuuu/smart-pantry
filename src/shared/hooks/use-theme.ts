import { useCallback, useSyncExternalStore } from "react";

export const THEMES = ["light", "dark"] as const;
export type Theme = (typeof THEMES)[number];

export const DEFAULT_THEME: Theme = "light";
export const THEME_STORAGE_KEY = "smart-pantry-theme";

export function isTheme(value: unknown): value is Theme {
	return (
		typeof value === "string" && (THEMES as readonly string[]).includes(value)
	);
}

/**
 * The DOM is the source of truth, not `localStorage`.
 *
 * The inline script in `__root.tsx` sets `data-theme` before first paint, and
 * storage can throw or be empty in a private window — reading it back to decide
 * the next theme meant the toggle computed "light -> dark" forever and the user
 * could never get back to light.
 */
function readAppliedTheme(): Theme {
	if (typeof document === "undefined") return DEFAULT_THEME;
	const applied = document.documentElement.dataset.theme;
	return isTheme(applied) ? applied : DEFAULT_THEME;
}

/**
 * One store for every `useTheme` caller. `Navbar` renders two `ThemeToggle`s
 * (desktop and mobile); with per-instance state, toggling one left the other's
 * icon and `aria-label` inverted after a viewport change.
 */
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}

export function applyTheme(next: Theme): void {
	document.documentElement.dataset.theme = next;
	try {
		localStorage.setItem(THEME_STORAGE_KEY, next);
	} catch {
		// Storage blocked: the theme still holds for this session.
	}
	for (const listener of listeners) listener();
}

export function useTheme() {
	const theme = useSyncExternalStore(
		subscribe,
		readAppliedTheme,
		() => DEFAULT_THEME,
	);

	const setTheme = useCallback((next: Theme) => applyTheme(next), []);

	const toggleTheme = useCallback(() => {
		applyTheme(readAppliedTheme() === "dark" ? "light" : "dark");
	}, []);

	return { theme, setTheme, toggleTheme };
}
