import { useCallback, useEffect, useState } from "react";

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
 * The inline script in `__root.tsx` applies the stored theme before first paint;
 * this hook keeps React in step with it afterwards. Reads are wrapped because
 * `localStorage` throws in a private window with site data blocked.
 */
export function readStoredTheme(): Theme {
	try {
		const stored = localStorage.getItem(THEME_STORAGE_KEY);
		return isTheme(stored) ? stored : DEFAULT_THEME;
	} catch {
		return DEFAULT_THEME;
	}
}

export function useTheme() {
	const [theme, setThemeState] = useState<Theme>(DEFAULT_THEME);

	// Runs after hydration: the DOM already has the right theme, so this only
	// syncs React's copy and never causes a visible flip.
	useEffect(() => {
		setThemeState(readStoredTheme());
	}, []);

	const setTheme = useCallback((next: Theme) => {
		setThemeState(next);
		document.documentElement.dataset.theme = next;
		try {
			localStorage.setItem(THEME_STORAGE_KEY, next);
		} catch {
			// A viewer who blocks storage still gets the theme for this session.
		}
	}, []);

	const toggleTheme = useCallback(() => {
		setTheme(readStoredTheme() === "dark" ? "light" : "dark");
	}, [setTheme]);

	return { theme, setTheme, toggleTheme };
}
