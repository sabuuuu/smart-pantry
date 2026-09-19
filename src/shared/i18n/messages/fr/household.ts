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
};
