import { getEnv } from "../src/env.ts";

/**
 * Points the bot at this deployment's webhook. Run once per deployment URL:
 *
 *   pnpm telegram:webhook                 # uses SITE_URL
 *   pnpm telegram:webhook https://…       # or an explicit origin
 *
 * `secret_token` makes Telegram send TELEGRAM_WEBHOOK_SECRET in a header the
 * route checks; `allowed_updates` keeps it from sending anything but messages.
 */
const env = getEnv();
const origin = process.argv[2] ?? env.SITE_URL;

if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_WEBHOOK_SECRET || !origin) {
	console.error(
		"Needs TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET, and SITE_URL (or an origin argument).",
	);
	process.exit(1);
}

const url = new URL("/api/telegram/webhook", origin).toString();
const response = await fetch(
	`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/setWebhook`,
	{
		method: "POST",
		headers: { "content-type": "application/json" },
		body: JSON.stringify({
			url,
			secret_token: env.TELEGRAM_WEBHOOK_SECRET,
			allowed_updates: ["message"],
		}),
	},
);
const body = await response.json();
console.log(response.ok ? `Webhook set: ${url}` : "Telegram refused:", body);
if (!response.ok) process.exit(1);
