/**
 * The Telegram feature's client-safe surface (D16). Server-side functions for
 * the digest job and the webhook live in `./server.ts`.
 */
export {
	createTelegramLinkFn,
	getTelegramStatusFn,
	unlinkTelegramFn,
} from "./server/telegram-fns";
export { TelegramLinkCard } from "./ui/telegram-link-card";
