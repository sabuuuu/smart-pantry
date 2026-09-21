import type { ErrorMessages } from "../en/error";

export const error: ErrorMessages = {
	unexpected: "Une erreur est survenue.",
	unauthorized: "Connectez-vous pour continuer.",
	forbidden: "Vous n'avez pas accès à ce foyer.",
	notFound: "Introuvable.",
	notFoundBody: "Ce lien est peut-être obsolète, ou la page a été déplacée.",
	inviteExpired: "Cette invitation a expiré.",
	inviteUsed: "Cette invitation a déjà été utilisée.",
	inviteWrongEmail:
		"Cette invitation a été émise pour une autre adresse e-mail.",
	householdNameTaken: "Vous avez déjà un foyer portant ce nom.",
	rateLimited:
		"Trop d'e-mails de connexion demandés. Patientez quelques minutes.",
	emailSendFailed: "Impossible d'envoyer l'e-mail. Réessayez dans un instant.",
};
