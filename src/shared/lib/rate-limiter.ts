/**
 * In-memory sliding-window rate limiter for sensitive or outbound operations
 * like recipe imports and public API requests.
 */
export class RateLimiter {
	private readonly requests = new Map<string, number[]>();

	constructor(
		private readonly maxRequests: number,
		private readonly windowMs: number,
	) {}

	/**
	 * Checks whether the given key is allowed to perform an action.
	 * If allowed, records the request timestamp.
	 */
	check(key: string): { allowed: boolean; retryAfterSeconds: number } {
		const now = Date.now();
		const timestamps = (this.requests.get(key) ?? []).filter(
			(t) => now - t < this.windowMs,
		);

		if (timestamps.length >= this.maxRequests) {
			const oldest = timestamps[0] ?? now;
			const retryAfterSeconds = Math.max(
				1,
				Math.ceil((this.windowMs - (now - oldest)) / 1000),
			);
			return { allowed: false, retryAfterSeconds };
		}

		timestamps.push(now);
		this.requests.set(key, timestamps);
		return { allowed: true, retryAfterSeconds: 0 };
	}

	/** Clears all tracked keys (useful for testing). */
	reset(): void {
		this.requests.clear();
	}
}

/** Default recipe import limiter: 10 imports per minute per household. */
export const recipeImportRateLimiter = new RateLimiter(10, 60_000);

/** Generative pantry ideas limiter: 5 requests per minute per household. */
export const pantryIdeasRateLimiter = new RateLimiter(5, 60_000);

/** General AI assistant limiter (auto-map, swaps, photo/text parse): 12/min per household. */
export const aiAssistantRateLimiter = new RateLimiter(12, 60_000);
