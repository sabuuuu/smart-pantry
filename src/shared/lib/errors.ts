import type { MessageKey, Messages } from "~/shared/i18n";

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
