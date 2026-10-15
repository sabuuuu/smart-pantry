import type { MessageTree } from "../../types";

export const telegram = {
	title: "Telegram",
	description: "Get the morning digest as a Telegram message.",
	connect: "Connect Telegram",
	open: "Open Telegram",
	openHint: "Tap Start in Telegram to finish. The link works for 15 minutes.",
	connected: "Connected",
	disconnect: "Disconnect",
	disconnected: "Telegram disconnected",
	notConfigured: "Telegram isn't set up on this server yet.",
	botLinked:
		"Connected. Your Smart Pantry morning digest will arrive in this chat.",
	botInvalidCode:
		"This link has expired or was already used. In Smart Pantry, open notification settings and tap Connect Telegram again.",
	botHelp:
		"To get your morning digest here, open Smart Pantry, go to notification settings and tap Connect Telegram.",
} satisfies MessageTree;

export type Telegram = typeof telegram;
