import { z } from "zod";

const schema = z.object({
	DATABASE_URL: z.url(),
	DATABASE_URL_UNPOOLED: z.url(),
	NEON_AUTH_BASE_URL: z.url(),
	NEON_AUTH_COOKIE_SECRET: z.string().min(32),
	NEON_AUTH_JWKS_URL: z.url().optional(),
	SITE_URL: z.url().optional(),
	OPENROUTER_API_KEY: z.string().min(1).optional(),
	OPENROUTER_MODEL: z.string().min(1).default("anthropic/claude-opus-5"),
	CRON_SECRET: z.string().min(1).optional(),

	/**
	 * Telegram bot for the morning digest (D23). All optional: without them the
	 * "Connect Telegram" card says so, and the digest job records why nothing
	 * was sent. The username is the bot's @handle without the @, for deep links.
	 * The webhook secret is what Telegram echoes back in
	 * `X-Telegram-Bot-Api-Secret-Token`, so only Telegram can call the webhook.
	 */
	TELEGRAM_BOT_TOKEN: z.string().min(1).optional(),
	TELEGRAM_BOT_USERNAME: z.string().min(1).optional(),
	TELEGRAM_WEBHOOK_SECRET: z
		.string()
		.regex(/^[A-Za-z0-9_-]{1,256}$/)
		.optional(),
});

export type Env = z.infer<typeof schema>;

let cached: Env | undefined;

export function getEnv(): Env {
	cached ??= schema.parse(process.env);
	return cached;
}
