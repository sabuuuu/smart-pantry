import { sql } from "drizzle-orm";
import { type Executor, getDb } from "~/db/client";
import type { StockStatus } from "~/db/schema/pantry.ts";
import type { ProductKind, StorageLocation } from "~/db/schema/products.ts";
import type { Ctx } from "~/features/household";

export type InShopRow = {
	productId: string;
	productName: string;
	productBrand: string | null;
	productKind: ProductKind;
	isStaple: boolean;
	defaultLocation: StorageLocation | null;
	pantryItemId: string | null;
	pantryStatus: StockStatus | null;
	pantryLocation: StorageLocation | null;
	pantryQuantity: string | null;
	pantryUnit: string | null;
	expiresAt: string | null;
};

export type FindInShopOptions = {
	kind?: ProductKind;
	limit?: number;
	executor?: Executor;
};

export async function findInShopProducts(
	ctx: Ctx,
	query: string,
	options: FindInShopOptions = {},
): Promise<InShopRow[]> {
	const db = options.executor ?? getDb();
	const limit = options.limit ?? 30;
	const trimmed = query.trim();
	const kindFilter = options.kind ? sql`and p.kind = ${options.kind}` : sql``;

	if (trimmed.length === 0) {
		const rows = await db.execute<InShopRow>(sql`
			with staple_products as (
				select
					p.id,
					p.name,
					p.brand,
					p.kind,
					p.is_staple as "isStaple",
					p.default_location as "defaultLocation"
				from products p
				where (p.household_id is null or p.household_id = ${ctx.householdId})
					${kindFilter}
				order by p.is_staple desc, p.name asc
				limit ${limit}
			)
			select
				sp.id as "productId",
				sp.name as "productName",
				sp.brand as "productBrand",
				sp.kind as "productKind",
				sp.is_staple as "isStaple",
				sp.default_location as "defaultLocation",
				pi.id as "pantryItemId",
				pi.status as "pantryStatus",
				pi.location as "pantryLocation",
				pi.quantity as "pantryQuantity",
				pi.unit as "pantryUnit",
				pi.expires_at as "expiresAt"
			from staple_products sp
			left join pantry_items pi on pi.product_id = sp.id and pi.household_id = ${ctx.householdId}
			order by sp.is_staple desc, sp.name asc
		`);
		return Array.from(rows);
	}

	const rows = await db.execute<InShopRow>(sql`
		with matched_aliases as (
			select distinct on (product_id)
				product_id,
				alias,
				similarity(alias_norm, norm(${trimmed})) as sim
			from product_aliases
			-- Seeded aliases (household_id is null) plus the ones this household
			-- taught. Another household's learned synonyms must not leak in.
			where (household_id is null or household_id = ${ctx.householdId})
				and (alias_norm % norm(${trimmed}) or alias ilike '%' || ${trimmed} || '%')
			order by product_id, sim desc
		),
		matched_products as (
			select
				p.id,
				p.name,
				p.brand,
				p.kind,
				p.is_staple as "isStaple",
				p.default_location as "defaultLocation",
				greatest(
					similarity(p.name_norm, norm(${trimmed})),
					coalesce(ma.sim, 0),
					case when p.brand ilike '%' || ${trimmed} || '%' then 0.8 else 0 end,
					case when p.name ilike '%' || ${trimmed} || '%' then 0.9 else 0 end
				)::float as score
			from products p
			left join matched_aliases ma on ma.product_id = p.id
			where (p.household_id is null or p.household_id = ${ctx.householdId})
				${kindFilter}
				and (
					p.name_norm % norm(${trimmed})
					or p.name ilike '%' || ${trimmed} || '%'
					or p.brand ilike '%' || ${trimmed} || '%'
					or ma.product_id is not null
				)
			order by score desc, p.name asc
			limit ${limit}
		)
		select
			mp.id as "productId",
			mp.name as "productName",
			mp.brand as "productBrand",
			mp.kind as "productKind",
			mp.is_staple as "isStaple",
			mp.default_location as "defaultLocation",
			pi.id as "pantryItemId",
			pi.status as "pantryStatus",
			pi.location as "pantryLocation",
			pi.quantity as "pantryQuantity",
			pi.unit as "pantryUnit",
			pi.expires_at as "expiresAt"
		from matched_products mp
		left join pantry_items pi on pi.product_id = mp.id and pi.household_id = ${ctx.householdId}
		order by mp.score desc, mp.name asc
	`);

	return Array.from(rows);
}
