import type { CollectionFilter } from "./schema";

export type HouseholdCollection = {
	id: string;
	householdId: string;
	name: string;
	filter: CollectionFilter | null;
	position: number;
	createdAt: string;
};
