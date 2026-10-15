import { randomBytes } from "node:crypto";
import { z } from "zod";
import {
	DEFAULT_LOCALE,
	getCatalog,
	isLocale,
	type Locale,
	translate,
} from "~/shared/i18n";
import {
	claimTelegramLinkCode,
	updateTelegramLinkCode,
} from "../db/telegram-queries";
import { getTelegramConfig, sendTelegramMessage } from "../server/telegram-api";

const LINK_CODE_TTL_MS = 15 * 60 * 1000;

/**
 * Starts linking: a one-time code, carried to the bot in a `t.me` deep link.
 * Telegram limits the start payload to 64 chars of `[A-Za-z0-9_-]`; base64url
 * of 18 random bytes is 24 of them.
 */
export async function createTelegramLink(
	userId: string,
	now: Date = new Date(),
): Promise<string> {
	const config = getTelegramConfig();
	if (!config) throw new Error("Telegram is not configured on this server");

	const code = randomBytes(18).toString("base64url");
	await updateTelegramLinkCode(
		userId,
		code,
		new Date(now.getTime() + LINK_CODE_TTL_MS),
	);
	return `https://t.me/${config.botUsername}?start=${code}`;
}

/** The part of a Telegram update this bot reads. Everything else is ignored. */
export const telegramUpdateSchema = z.object({
	message: z
		.object({
			chat: z.object({ id: z.number() }),
			text: z.string().optional(),
			from: z.object({ language_code: z.string().optional() }).optional(),
		})
		.optional(),
});

export type TelegramUpdate = z.infer<typeof telegramUpdateSchema>;

/** `"/start abc"` → `"abc"`. Anything else, including a bare `/start`, is null. */
export function parseStartCode(text: string | undefined): string | null {
	const match = text
		?.trim()
		.match(/^\/start(?:@\w+)?\s+([A-Za-z0-9_-]{1,64})$/);
	return match?.[1] ?? null;
}

type ReplyKey =
	| "telegram.botLinked"
	| "telegram.botInvalidCode"
	| "telegram.botHelp";

function reply(chatId: string, locale: Locale, key: ReplyKey) {
	const text = translate(getCatalog(locale), key, undefined, locale);
	return sendTelegramMessage(chatId, text);
}

/**
 * Handles one webhook update. Before linking there is no profile to take a
 * locale from, so replies use the language Telegram reports for the sender.
 */
export async function handleTelegramUpdate(
	update: TelegramUpdate,
	now: Date = new Date(),
): Promise<void> {
	const message = update.message;
	if (!message) return;

	const chatId = String(message.chat.id);
	const reported = message.from?.language_code?.slice(0, 2) ?? "";
	const senderLocale = isLocale(reported) ? reported : DEFAULT_LOCALE;

	const code = parseStartCode(message.text);
	if (!code) return reply(chatId, senderLocale, "telegram.botHelp");

	const claimed = await claimTelegramLinkCode(code, chatId, now);
	if (!claimed) return reply(chatId, senderLocale, "telegram.botInvalidCode");

	const locale = isLocale(claimed.locale) ? claimed.locale : senderLocale;
	return reply(chatId, locale, "telegram.botLinked");
}
