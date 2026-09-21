import { useEffect, useState } from "react";

/**
 * Delays a fast-changing value.
 *
 * Search boxes key their query off this: without it every keystroke fires a
 * trigram scan, and the in-shop screen is used on exactly the bad signal that
 * makes that expensive.
 */
export function useDebounced<T>(value: T, delayMs = 250): T {
	const [debounced, setDebounced] = useState(value);

	useEffect(() => {
		const timer = setTimeout(() => setDebounced(value), delayMs);
		return () => clearTimeout(timer);
	}, [value, delayMs]);

	return debounced;
}
