import type { SQL } from "drizzle-orm";
import { describe, expect, it, vi } from "vitest";
import { bootstrapDatabase, bootstrapStatements } from "./bootstrap";

function isStringChunk(chunk: unknown): chunk is { value: string[] } {
	return (
		typeof chunk === "object" &&
		chunk !== null &&
		"value" in chunk &&
		Array.isArray(chunk.value)
	);
}

function statementText(statement: SQL): string {
	return statement.queryChunks
		.filter(isStringChunk)
		.flatMap((chunk) => chunk.value)
		.join(" ")
		.toLowerCase();
}

function fakeDb() {
	const executed: SQL[] = [];
	return {
		executed,
		execute: vi.fn((query: SQL) => {
			executed.push(query);
			return Promise.resolve(undefined);
		}),
	};
}

describe("bootstrapDatabase", () => {
	it("runs every statement, in order", async () => {
		const db = fakeDb();
		await bootstrapDatabase(db);
		expect(db.execute).toHaveBeenCalledTimes(bootstrapStatements.length);
		expect(db.executed).toEqual([...bootstrapStatements]);
	});

	it("stops at the first failure rather than pressing on", async () => {
		const error = new Error("connection refused");
		const db = { execute: vi.fn().mockRejectedValue(error) };
		await expect(bootstrapDatabase(db)).rejects.toThrow(error);
		expect(db.execute).toHaveBeenCalledTimes(1);
	});

	it("is safe to re-run: every statement is idempotent", () => {
		for (const statement of bootstrapStatements) {
			expect(statementText(statement)).toMatch(/if not exists|or replace/);
		}
	});

	it("declares norm() immutable so generated columns can use it", () => {
		const norm = bootstrapStatements.find((statement) =>
			statementText(statement).includes("function public.norm(text)"),
		);
		expect(norm).toBeDefined();
		expect(statementText(norm ?? bootstrapStatements[0])).toContain(
			"immutable",
		);
	});

	it("installs the extensions the trigram indexes need", () => {
		const all = bootstrapStatements.map(statementText).join(" ");
		expect(all).toContain("pg_trgm");
		expect(all).toContain("unaccent");
	});

	it("schema-qualifies every function, definition and call", () => {
		// Postgres inlines norm() into index expressions and resolves the body
		// against the search_path at CREATE INDEX time. Unqualified, the
		// collections unique index fails with "immutable_unaccent does not exist".
		const functions = bootstrapStatements
			.map(statementText)
			.filter((text) => text.includes("function"));
		expect(functions).toHaveLength(2);
		for (const text of functions) {
			expect(text).toContain("create or replace function public.");
		}
		const norm = functions.find((text) => text.includes("public.norm(text)"));
		expect(norm).toContain("public.immutable_unaccent($1)");
	});

	it("normalises whitespace, not the letter s", () => {
		// `\s` in a JS template literal loses its backslash and reaches Postgres as
		// a bare `s`, which collapses "Épaisse" to "epai e". Use POSIX classes.
		const norm = bootstrapStatements
			.map(statementText)
			.find((text) => text.includes("public.norm(text)"));
		expect(norm).toContain("'[[:space:]]+'");
		expect(norm).not.toMatch(/regexp_replace\([^)]*'s\+'/);
	});
});
