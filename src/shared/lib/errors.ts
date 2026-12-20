import { getCatalog, type MessageKey, type Messages } from "~/shared/i18n";

/**
 * Errors carry a message key, not a sentence. The server never decides what the
 * user reads — the UI resolves the key through `t()` in the viewer's locale.
 * `message` stays English and is for logs only.
 */
export abstract class AppError extends Error {
	abstract readonly status: number;
	abstract readonly messageKey: MessageKey<Messages>;

	constructor(message: string) {
		super(message);
		this.name = new.target.name;
	}
}

/** No session at all. The caller should be sent to sign in. */
export class UnauthorizedError extends AppError {
	readonly status = 401;
	readonly messageKey = "error.unauthorized" as const;

	constructor(message = "No authenticated user") {
		super(message);
	}
}

/** Authenticated, but not a member of the household — or not a high enough role. */
export class ForbiddenError extends AppError {
	readonly status = 403;
	readonly messageKey = "error.forbidden" as const;

	constructor(message = "Not permitted for this household") {
		super(message);
	}
}

export class NotFoundError extends AppError {
	readonly status = 404;
	readonly messageKey = "error.notFound" as const;

	constructor(message = "Not found") {
		super(message);
	}
}

/** The request was well-formed but the world says no — expired invite, duplicate name. */
export class ConflictError extends AppError {
	readonly status = 409;
	readonly messageKey: MessageKey<Messages>;

	constructor(messageKey: MessageKey<Messages>, message: string) {
		super(message);
		this.messageKey = messageKey;
	}
}

/**
 * Only the `message` of a thrown error reliably survives the server-function
 * boundary — custom fields do not. So `appErrorMiddleware` rethrows with the
 * message key *as* the message, and the client turns it back into a key here.
 *
 * Validated against the catalog rather than trusted: an unrecognised string
 * (a network failure, an auth server error, a bug) must not be rendered at the user
 * as if it were a translation.
 */
const ERROR_KEYS: ReadonlySet<string> = new Set(
	Object.keys(getCatalog("en").error).map((key) => `error.${key}`),
);

export function toMessageKey(error: unknown): MessageKey<Messages> {
	const message = error instanceof Error ? error.message : "";
	if (ERROR_KEYS.has(message)) {
		// Safe: the set is built from the catalog, so membership proves the type.
		return message as MessageKey<Messages>;
	}
	return "error.unexpected";
}
