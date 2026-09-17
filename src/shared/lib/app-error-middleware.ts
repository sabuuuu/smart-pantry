import { createMiddleware } from "@tanstack/react-start";
import { AppError } from "./errors";

/**
 * Turns a thrown `AppError` into something the client can translate.
 *
 * Server functions keep throwing typed errors; this is the one place that knows
 * the wire only carries `message`. The English detail stays in the server log,
 * and the client receives the message key — so "this invite has expired" and
 * "this invite was already used" stop collapsing into "something went wrong".
 */
export const appErrorMiddleware = createMiddleware({ type: "function" }).server(
	async ({ next }) => {
		try {
			return await next();
		} catch (error) {
			if (error instanceof AppError) {
				console.error(`[${error.name}] ${error.message}`);
				throw new Error(error.messageKey);
			}
			throw error;
		}
	},
);
