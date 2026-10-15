import { createFileRoute } from "@tanstack/react-router";
import {
	handleTelegramWebhook,
	TELEGRAM_SECRET_HEADER,
} from "~/features/telegram/server";

export const Route = createFileRoute("/api/telegram/webhook")({
	server: {
		handlers: {
			POST: async ({ request }: { request: Request }) => {
				const result = await handleTelegramWebhook({
					secretHeader: request.headers.get(TELEGRAM_SECRET_HEADER),
					body: await request.json().catch(() => null),
				});
				return new Response(null, { status: result.status });
			},
		},
	},
});
