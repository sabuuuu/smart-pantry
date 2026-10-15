import { createServerFn } from "@tanstack/react-start";
import { requireUser } from "~/features/auth/server";
import { appErrorMiddleware } from "~/shared/lib/app-error-middleware";
import { clearTelegramChat, findTelegramChatId } from "../db/telegram-queries";
import { createTelegramLink } from "../services/link-service";
import { getTelegramConfig } from "./telegram-api";

// Per user, not per household: each member links their own chat, so these take
// no household id and need no tenancy guard.

export const getTelegramStatusFn = createServerFn({ method: "GET" })
	.middleware([appErrorMiddleware])
	.handler(async () => {
		const user = await requireUser();
		const profile = await findTelegramChatId(user.id);
		return {
			isConfigured: getTelegramConfig() !== null,
			isLinked: Boolean(profile?.telegramChatId),
		};
	});

export const createTelegramLinkFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.handler(async () => {
		const user = await requireUser();
		return { url: await createTelegramLink(user.id) };
	});

export const unlinkTelegramFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.handler(async () => {
		const user = await requireUser();
		await clearTelegramChat(user.id);
	});
