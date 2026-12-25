import { z } from "zod";

const schema = z.object({
	DATABASE_URL: z.url(),
	DATABASE_URL_UNPOOLED: z.url(),
	NEON_AUTH_BASE_URL: z.url(),
	NEON_AUTH_COOKIE_SECRET: z.string().min(32),
	NEON_AUTH_JWKS_URL: z.url().optional(),
	SITE_URL: z.url().optional(),
	AI_KEY_ANTHROPIC: z.string().min(1),
	ANTHROPIC_WORKSPACE_ID: z.string().min(1).optional(),
	ANTHROPIC_MODEL: z.string().min(1).default("claude-sonnet-5-6"),
	CRON_SECRET: z.string().min(1),

	/**
	 * Telegram bot for the morning digest (D23). Required for deployments.
	 * The username is the bot's @handle without the @, for deep links.
	 * The webhook secret is what Telegram echoes back in
	 * `X-Telegram-Bot-Api-Secret-Token`, so only Telegram can call the webhook.
	 */
	TELEGRAM_BOT_TOKEN: z.string().min(1),
	TELEGRAM_BOT_USERNAME: z.string().min(1),
	TELEGRAM_WEBHOOK_SECRET: z.string().regex(/^[A-Za-z0-9_-]{1,256}$/),
});

export type Env = z.infer<typeof schema>;

let cached: Env | undefined;

export function getEnv(): Env {
	cached ??= schema.parse(process.env);
	return cached;
}
