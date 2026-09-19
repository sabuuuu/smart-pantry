import { sql } from "drizzle-orm";
import { type Executor, getDb } from "~/db/client";
import type { Ctx } from "~/features/household";
import type { MissingIngredient, RecipeReadinessItem } from "../types";

export type FindReadinessOptions = {
	maxMinutes?: number;
	executor?: Executor;
};

/**
 * Returns household recipe readiness in ONE round-trip query.
 * Aggregates over recipes ⋈ recipe_ingredients ⟕ pantry_items,
 * returning per-recipe readiness counts and final verdict.
 */
export async function findHouseholdReadiness(
	ctx: Ctx,
	options: FindReadinessOptions = {},
): Promise<RecipeReadinessItem[]> {
	const db = options.executor ?? getDb();
	const maxMinutesFilter =
		typeof options.maxMinutes === "number"
			? sql`and r.prep_minutes <= ${options.maxMinutes}`
			: sql``;

	const rows = await db.execute<RecipeReadinessItem>(sql`
		with household_stock as (
			select
				product_id,
				bool_or(status = 'in_stock') as has_in_stock,
				bool_or(status = 'low') as has_low,
				bool_or(status = 'out') as has_out,
				min(expires_at) filter (where status <> 'out') as min_expires_at
			from pantry_items
			where household_id = ${ctx.householdId}
			group by product_id
		),
		ingredient_verdicts as (
			select
				ri.id as ingredient_id,
				ri.recipe_id,
				ri.optional,
				case
					when ri.product_id is null then 'unknown'
					when p.is_staple and not coalesce(hs.has_out, false) then 'have'
					when p.is_staple and coalesce(hs.has_out, false) and not coalesce(hs.has_in_stock, false) and not coalesce(hs.has_low, false) then 'missing'
					when hs.product_id is null or (not coalesce(hs.has_in_stock, false) and not coalesce(hs.has_low, false)) then 'missing'
					when hs.min_expires_at is not null and hs.min_expires_at < current_date then 'expired'
					when coalesce(hs.has_low, false) and not coalesce(hs.has_in_stock, false) then 'low'
					else 'have'
				end as verdict
			from recipe_ingredients ri
			inner join recipes r on r.id = ri.recipe_id
			left join products p on p.id = ri.product_id
			left join household_stock hs on hs.product_id = ri.product_id
			where r.household_id = ${ctx.householdId}
		)
		select
			r.id as "recipeId",
			r.title,
			r.prep_minutes as "prepMinutes",
			r.servings,
			r.is_favourite as "isFavourite",
			coalesce(count(iv.ingredient_id), 0)::int as "totalIngredients",
			coalesce(count(case when iv.optional = false then 1 end), 0)::int as "requiredCount",
			coalesce(count(case when iv.optional = false and iv.verdict = 'missing' then 1 end), 0)::int as "missingCount",
			coalesce(count(case when iv.verdict = 'low' then 1 end), 0)::int as "lowCount",
			coalesce(count(case when iv.verdict = 'expired' then 1 end), 0)::int as "expiredCount",
			coalesce(count(case when iv.verdict = 'unknown' then 1 end), 0)::int as "unknownCount",
			case
				when coalesce(count(case when iv.optional = false and iv.verdict = 'missing' then 1 end), 0) = 0 then 'ready'
				when coalesce(count(case when iv.optional = false and iv.verdict = 'missing' then 1 end), 0) between 1 and 2 then 'almost'
				else 'no'
			end as "verdict"
		from recipes r
		left join ingredient_verdicts iv on iv.recipe_id = r.id
		where r.household_id = ${ctx.householdId}
			${maxMinutesFilter}
		group by r.id, r.title, r.prep_minutes, r.servings, r.is_favourite
		order by r.is_favourite desc, "missingCount" asc, r.title asc
	`);

	return Array.from(rows);
}

/**
 * Returns missing required ingredients for a specific recipe.
 */
export async function findRecipeMissingIngredients(
	ctx: Ctx,
	recipeId: string,
	executor?: Executor,
): Promise<MissingIngredient[]> {
	const db = executor ?? getDb();

	const rows = await db.execute<MissingIngredient>(sql`
		with household_stock as (
			select
				product_id,
				bool_or(status = 'in_stock') as has_in_stock,
				bool_or(status = 'low') as has_low,
				bool_or(status = 'out') as has_out,
				min(expires_at) filter (where status <> 'out') as min_expires_at
			from pantry_items
			where household_id = ${ctx.householdId}
			group by product_id
		),
		ingredient_verdicts as (
			select
				ri.id as "ingredientId",
				ri.raw_text as "rawText",
				ri.product_id as "productId",
				p.name as "productName",
				coalesce(p.is_staple, false) as "isStaple",
				case
					when ri.product_id is null then 'unknown'
					when p.is_staple and not coalesce(hs.has_out, false) then 'have'
					when p.is_staple and coalesce(hs.has_out, false) and not coalesce(hs.has_in_stock, false) and not coalesce(hs.has_low, false) then 'missing'
					when hs.product_id is null or (not coalesce(hs.has_in_stock, false) and not coalesce(hs.has_low, false)) then 'missing'
					when hs.min_expires_at is not null and hs.min_expires_at < current_date then 'expired'
					when coalesce(hs.has_low, false) and not coalesce(hs.has_in_stock, false) then 'low'
					else 'have'
				end as verdict
			from recipe_ingredients ri
			inner join recipes r on r.id = ri.recipe_id
			left join products p on p.id = ri.product_id
			left join household_stock hs on hs.product_id = ri.product_id
			where r.household_id = ${ctx.householdId}
				and r.id = ${recipeId}
				and ri.optional = false
		)
		select
			"ingredientId",
			"rawText",
			"productId",
			"productName",
			"isStaple",
			verdict
		from ingredient_verdicts
		where verdict = 'missing'
		order by "rawText" asc
	`);

	return Array.from(rows);
}
