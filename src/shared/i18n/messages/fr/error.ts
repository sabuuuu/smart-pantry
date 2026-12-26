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
	rateLimited: "Trop de tentatives. Patientez quelques minutes.",
	invalidCredentials: "E-mail ou mot de passe incorrect.",
	emailTaken: "Un compte existe déjà avec cet e-mail. Connectez-vous plutôt.",
	weakPassword:
		"Choisissez un mot de passe plus solide — au moins 8 caractères, avec une lettre et un chiffre.",
	emailNotConfirmed:
		"Ce compte attend une confirmation par e-mail. Demandez à la personne qui gère l'app de désactiver la vérification des e-mails dans Neon Auth.",
	pantryLocationTaken: "Ce produit existe déjà à cet emplacement.",
};
