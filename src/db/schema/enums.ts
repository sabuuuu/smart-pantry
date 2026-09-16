import { pgEnum } from "drizzle-orm/pg-core";

export const memberRole = pgEnum("member_role", ["owner", "admin", "member"]);

export const productKind = pgEnum("product_kind", [
	"food",
	"drink",
	"cleaning",
	"hygiene",
	"household",
	"pet",
	"other",
]);

export const storageLocation = pgEnum("storage_location", [
	"fridge",
	"freezer",
	"pantry",
	"counter",
]);

export const stockStatus = pgEnum("stock_status", ["in_stock", "low", "out"]);

export const shoppingReason = pgEnum("shopping_reason", [
	"manual",
	"ran_out",
	"recipe",
	"expiring",
]);

export const consumptionEvent = pgEnum("consumption_event", [
	"bought",
	"opened",
	"finished",
	"wasted",
]);
