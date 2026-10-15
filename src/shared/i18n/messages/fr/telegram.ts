import type { Messages } from "../en";

export const telegram: Messages["telegram"] = {
	title: "Telegram",
	description: "Recevez le briefing du matin dans Telegram.",
	connect: "Connecter Telegram",
	open: "Ouvrir Telegram",
	openHint:
		"Appuyez sur Démarrer dans Telegram pour terminer. Le lien est valable 15 minutes.",
	connected: "Connecté",
	disconnect: "Déconnecter",
	disconnected: "Telegram déconnecté",
	notConfigured: "Telegram n'est pas encore configuré sur ce serveur.",
	botLinked:
		"Connecté. Votre briefing du matin Smart Pantry arrivera dans cette conversation.",
	botInvalidCode:
		"Ce lien a expiré ou a déjà été utilisé. Dans Smart Pantry, ouvrez les réglages de notification et appuyez de nouveau sur Connecter Telegram.",
	botHelp:
		"Pour recevoir votre briefing du matin ici, ouvrez Smart Pantry, allez dans les réglages de notification et appuyez sur Connecter Telegram.",
};
