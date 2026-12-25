import { and, eq, inArray, isNull, or, sql } from "drizzle-orm";
import { type Executor, getDb } from "~/db/client";
import {
	type Product,
	productAliases,
	productShares,
	products,
	type StorageLocation,
} from "~/db/schema/products.ts";
import type { Ctx } from "~/features/household";
import type { ProductKind, ProductSearchResult } from "../types";

export type SearchProductsOptions = {
	kind?: ProductKind;
	limit?: number;
	executor?: Executor;
};

/**
 * Searches the catalog (global products + current household's custom products)
 * using PostgreSQL trigram fuzzy matching across name, brand, and aliases.
 */
export async function findProductsByQuery(
	ctx: Ctx,
	query: string,
	options: SearchProductsOptions = {},
): Promise<ProductSearchResult[]> {
	const db = options.executor ?? getDb();
	const limit = options.limit ?? 20;
	const kindFilter = options.kind ? sql`and p.kind = ${options.kind}` : sql``;

	const rows = await db.execute<ProductSearchResult>(sql`
		with matched_aliases as (
			select distinct on (product_id)
				product_id,
				alias,
				similarity(alias_norm, norm(${query})) as sim
			from product_aliases
			-- Seeded aliases (household_id is null) plus the ones this household
			-- taught. Another household's learned synonyms must not leak in.
			where (household_id is null or household_id = ${ctx.householdId})
				and (alias_norm % norm(${query}) or alias ilike '%' || ${query} || '%')
			order by product_id, sim desc
		)
		select
			p.id,
			p.name,
			p.brand,
			p.kind,
			p.category,
			p.is_staple as "isStaple",
			p.default_location as "defaultLocation",
			p.default_unit as "defaultUnit",
			p.shelf_life_pantry as "shelfLifePantry",
			p.shelf_life_fridge as "shelfLifeFridge",
			p.shelf_life_freezer as "shelfLifeFreezer",
			p.shelf_life_opened as "shelfLifeOpened",
			ma.alias as "matchedAlias",
			(p.household_id is not null) as "isHouseholdCustom",
			greatest(
				similarity(p.name_norm, norm(${query})),
				coalesce(ma.sim, 0),
				case when p.brand ilike '%' || ${query} || '%' then 0.8 else 0 end,
				case when p.name ilike '%' || ${query} || '%' then 0.9 else 0 end
			)::float as score
		from products p
		left join matched_aliases ma on ma.product_id = p.id
		where (
			p.household_id is null
			or p.household_id = ${ctx.householdId}
			or exists (
				select 1 from product_shares ps
				where ps.product_id = p.id and ps.household_id = ${ctx.householdId}
			)
		)
			${kindFilter}
			and (
				p.name_norm % norm(${query})
				or p.name ilike '%' || ${query} || '%'
				or p.brand ilike '%' || ${query} || '%'
				or ma.product_id is not null
			)
		order by score desc, p.name asc
		limit ${limit}
	`);

	return Array.from(rows);
}

/**
 * Returns staples and common products when search query is empty.
 */
export async function findStaplesOrRecentProducts(
	ctx: Ctx,
	options: SearchProductsOptions = {},
): Promise<ProductSearchResult[]> {
	const db = options.executor ?? getDb();
	const limit = options.limit ?? 20;
	const kindFilter = options.kind ? sql`and p.kind = ${options.kind}` : sql``;

	const rows = await db.execute<ProductSearchResult>(sql`
		select
			p.id,
			p.name,
			p.brand,
			p.kind,
			p.category,
			p.is_staple as "isStaple",
			p.default_location as "defaultLocation",
			p.default_unit as "defaultUnit",
			p.shelf_life_pantry as "shelfLifePantry",
			p.shelf_life_fridge as "shelfLifeFridge",
			p.shelf_life_freezer as "shelfLifeFreezer",
			p.shelf_life_opened as "shelfLifeOpened",
			null as "matchedAlias",
			(p.household_id is not null) as "isHouseholdCustom",
			1.0::float as score
		from products p
		where (
			p.household_id is null
			or p.household_id = ${ctx.householdId}
			or exists (
				select 1 from product_shares ps
				where ps.product_id = p.id and ps.household_id = ${ctx.householdId}
			)
		)
			${kindFilter}
		order by p.is_staple desc, p.name asc
		limit ${limit}
	`);

	return Array.from(rows);
}

export async function findProductById(
	ctx: Ctx,
	productId: string,
	exec: Executor = getDb(),
): Promise<Product | null> {
	const sharedSubquery = exec
		.select({ productId: productShares.productId })
		.from(productShares)
		.where(eq(productShares.householdId, ctx.householdId));

	const [row] = await exec
		.select()
		.from(products)
		.where(
			and(
				eq(products.id, productId),
				or(
					isNull(products.householdId),
					eq(products.householdId, ctx.householdId),
					inArray(products.id, sharedSubquery),
				),
			),
		)
		.limit(1);

	return row ?? null;
}

export async function insertCustomProduct(
	ctx: Ctx,
	input: {
		name: string;
		brand?: string | null;
		kind?: ProductKind;
		category?: string | null;
		defaultLocation?: StorageLocation | null;
		defaultUnit?: string | null;
		isStaple?: boolean;
		shelfLifePantry?: number | null;
		shelfLifeFridge?: number | null;
		shelfLifeFreezer?: number | null;
		shelfLifeOpened?: number | null;
	},
	exec: Executor = getDb(),
): Promise<Product> {
	const [created] = await exec
		.insert(products)
		.values({
			householdId: ctx.householdId,
			name: input.name,
			brand: input.brand ?? null,
			kind: input.kind ?? "food",
			category: input.category ?? null,
			defaultLocation: input.defaultLocation ?? null,
			defaultUnit: input.defaultUnit ?? null,
			isStaple: input.isStaple ?? false,
			shelfLifePantry: input.shelfLifePantry ?? null,
			shelfLifeFridge: input.shelfLifeFridge ?? null,
			shelfLifeFreezer: input.shelfLifeFreezer ?? null,
			shelfLifeOpened: input.shelfLifeOpened ?? null,
		})
		.onConflictDoUpdate({
			target: [products.householdId, products.nameNorm],
			set: {
				// Only overwrite when a brand was actually supplied. Quick-adding
				// "olive oil" with the brand left blank must not erase "Puget".
				brand: sql`coalesce(${input.brand ?? null}, ${products.brand})`,
				updatedAt: new Date(),
			},
		})
		.returning();

	if (!created) {
		throw new Error("Failed to insert custom product");
	}

	return created;
}

/**
 * Writes a learned alias, scoped to the household that confirmed it.
 *
 * Takes a `Ctx` like every other household-scoped write: an alias learned here
 * must not change what another household's search returns. Seeded aliases are
 * the only ones with a null household, and they are written by the seeder.
 */
export async function insertProductAlias(
	ctx: Ctx,
	productId: string,
	alias: string,
	lang = "en",
	exec: Executor = getDb(),
): Promise<void> {
	const trimmed = alias.trim();
	if (!trimmed) return;

	await exec
		.insert(productAliases)
		.values({
			householdId: ctx.householdId,
			productId,
			alias: trimmed,
			lang,
		})
		.onConflictDoNothing({
			target: [
				productAliases.householdId,
				productAliases.productId,
				productAliases.aliasNorm,
			],
		});
}
