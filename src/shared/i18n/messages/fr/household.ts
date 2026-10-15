import { plural } from "../../types";
import type { Household } from "../en/household";

export const household: Household = {
	one: "Foyer",
	other: "Foyers",
	create: "Créer un foyer",
	createSubtitle:
		"Le foyer, c'est le garde-manger partagé. Vous pourrez inviter plus tard.",
	nameLabel: "Nom du foyer",
	namePlaceholder: "Maison",
	createAction: "Créer",
	join: "Rejoindre avec un code",
	joinSubtitle: "Quelqu'un en a déjà créé un ? Collez son code.",
	codeLabel: "Code d'invitation",
	codePlaceholder: "ABCD234XYZ",
	joinAction: "Rejoindre",
	switcherLabel: "Changer de foyer",
	members: plural({ one: "{count} membre", other: "{count} membres" }),
	invite: "Inviter quelqu'un",
	inviteSubtitle:
		"Générez un code pour partager ce garde-manger avec vos proches.",
	inviteCreated: "Partagez ce code. Il expire dans 7 jours.",
	inviteEmailLabel: "Restreindre à une adresse e-mail (facultatif)",
	roleOwner: "Propriétaire",
	roleAdmin: "Administrateur",
	roleMember: "Membre",
	emptyTitle: "Aucun foyer",
	emptyBody: "Créez-en un pour commencer à suivre ce qu'il y a à la maison.",
	seedCooking: "Cuisine",
	seedBaking: "Pâtisserie",
	seedCleaning: "Entretien",
	seedHygiene: "Hygiène",
	notifications: "Notifications",
	notificationsTitle: "Paramètres de notification",
	notificationsSubtitle:
		"Configurez le récapitulatif du matin et les heures calmes pour ce foyer.",
	digestSection: "Récapitulatif du matin",
	digestEnabledLabel: "Envoyer le récapitulatif quotidien",
	digestEnabledDesc:
		"Recevez chaque matin les recettes prêtes pour ce soir et les produits urgents.",
	digestTimeLabel: "Heure souhaitée",
	timezoneLabel: "Fuseau horaire",
	expiryAlertsSection: "Rappels de péremption",
	expiryAlertsLabel: "Alertes produits à consommer",
	expiryAlertsDesc:
		"Soyez prévenu lorsque des aliments arrivent à date de péremption.",
	quietHoursSection: "Heures calmes",
	quietHoursLabel: "Activer les heures calmes",
	quietHoursDesc:
		"Suspendre les alertes de péremption la nuit. Le briefing du matin arrive toujours à l'heure choisie.",
	quietHoursStartLabel: "De",
	quietHoursEndLabel: "À",
	savePreferences: "Enregistrer les préférences",
	preferencesSaved: "Préférences de notification enregistrées",
};
