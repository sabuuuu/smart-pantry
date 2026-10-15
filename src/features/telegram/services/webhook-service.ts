import { getEnv } from "~/env";
import { handleTelegramUpdate, telegramUpdateSchema } from "./link-service";

export const TELEGRAM_SECRET_HEADER = "x-telegram-bot-api-secret-token";

/**
 * Constant-time, so the secret cannot be guessed a character at a time from
 * response timings. Hand-rolled rather than `node:crypto`'s timingSafeEqual:
 * route files reach the client build, where `node:crypto` does not exist.
 */
function isSameSecret(received: string, expected: string): boolean {
	if (received.length !== expected.length) return false;
	let difference = 0;
	for (let i = 0; i < expected.length; i++) {
		difference |= received.charCodeAt(i) ^ expected.charCodeAt(i);
	}
	return difference === 0;
}

/**
 * Anything that is not Telegram, or not configured, gets a 401/503 and nothing
 * runs. Once the caller is Telegram, failures still answer 200: a non-2xx makes
 * Telegram redeliver the update for hours, and a broken /start is better
 * retried by the person tapping Connect again than by a retry storm.
 */
export async function handleTelegramWebhook(input: {
	secretHeader: string | null;
	body: unknown;
}): Promise<{ status: 200 | 401 | 503 }> {
	const secret = getEnv().TELEGRAM_WEBHOOK_SECRET;
	if (!secret) return { status: 503 };
	if (!input.secretHeader || !isSameSecret(input.secretHeader, secret)) {
		return { status: 401 };
	}

	const parsed = telegramUpdateSchema.safeParse(input.body);
	if (!parsed.success) return { status: 200 };

	try {
		await handleTelegramUpdate(parsed.data);
	} catch (error) {
		console.error("Telegram webhook update failed", error);
	}
	return { status: 200 };
}
