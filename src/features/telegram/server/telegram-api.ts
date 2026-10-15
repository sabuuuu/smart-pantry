import { getEnv } from "~/env";

export type TelegramConfig = { token: string; botUsername: string };

/** Null when the bot is not set up: Telegram is optional, the app is not. */
export function getTelegramConfig(): TelegramConfig | null {
	const { TELEGRAM_BOT_TOKEN, TELEGRAM_BOT_USERNAME } = getEnv();
	if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_BOT_USERNAME) return null;
	return { token: TELEGRAM_BOT_TOKEN, botUsername: TELEGRAM_BOT_USERNAME };
}

/**
 * Plain text, no `parse_mode`: the digest carries user-typed recipe and product
 * names, and one stray `_` or `*` makes Markdown mode reject the whole message.
 */
export async function sendTelegramMessage(
	chatId: string,
	text: string,
): Promise<void> {
	const config = getTelegramConfig();
	if (!config) throw new Error("Telegram is not configured on this server");

	const response = await fetch(
		`https://api.telegram.org/bot${config.token}/sendMessage`,
		{
			method: "POST",
			headers: { "content-type": "application/json" },
			body: JSON.stringify({ chat_id: chatId, text }),
		},
	);
	if (!response.ok) {
		const body = await response.text();
		throw new Error(`Telegram sendMessage ${response.status}: ${body}`);
	}
}
