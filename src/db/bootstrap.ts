import { type SQL, sql } from "drizzle-orm";

/**
 * Database objects that Drizzle's schema language cannot express: the two
 * extensions, and the immutable `norm()` that generated columns and expression
 * indexes depend on. `unaccent` is only STABLE by default; the two-argument call
 * with an explicit dictionary is what makes the wrapper safe to mark IMMUTABLE.
 *
 * Both functions are schema-qualified, and `norm()` qualifies its call to
 * `immutable_unaccent`. This is load-bearing: Postgres inlines a plain SQL
 * function into an index expression and resolves the inlined body against the
 * search_path in force at CREATE INDEX time, where `public` is not guaranteed.
 * Unqualified, `collections_household_name_norm_key` fails with
 * "function immutable_unaccent(text) does not exist". Generated columns do not
 * inline, so they succeed either way and hide the bug until the index is built.
 *
 * The whitespace class is POSIX `[[:space:]]`, not `\s`, deliberately. This is a
 * JS template literal: a lone `\s` is not a recognised escape, so JS drops the
 * backslash and Postgres receives a bare `s`, silently collapsing every run of
 * the letter "s" into a space. The POSIX class has no backslash to lose.
 *
 * Run through the ORM (`pnpm db:bootstrap`) rather than a hand-written SQL
 * migration — see D12. Every statement is idempotent, so re-running is a no-op.
 */
export const bootstrapStatements = [
	sql`create extension if not exists pg_trgm`,
	sql`create extension if not exists unaccent`,
	sql`
		create or replace function public.immutable_unaccent(text)
		returns text
		language sql immutable strict parallel safe
		set search_path = extensions, public
		as $$ select unaccent('unaccent', $1) $$
	`,
	sql`
		create or replace function public.norm(text)
		returns text
		language sql immutable strict parallel safe
		as $$
			select btrim(regexp_replace(lower(public.immutable_unaccent($1)), '[[:space:]]+', ' ', 'g'))
		$$
	`,
] as const;

/** The narrow surface the bootstrap needs — keeps it driver-agnostic and testable. */
type ExecutableDb = { execute: (query: SQL) => PromiseLike<unknown> };

export async function bootstrapDatabase(db: ExecutableDb): Promise<void> {
	for (const statement of bootstrapStatements) {
		await db.execute(statement);
	}
}
