import { describe, expect, it } from "vitest";
import { meetsPasswordRules } from "./password-rules";
import { signInSchema, signUpSchema } from "./schema";

const person = { firstName: "Amina", lastName: "Benali", email: "a@b.dz" };

describe("password rules", () => {
	it("the checklist and the server agree", () => {
		for (const password of ["short1", "longenough", "12345678", "kitchen42"]) {
			const accepted = signUpSchema.safeParse({ ...person, password }).success;
			expect(accepted).toBe(meetsPasswordRules(password));
		}
		expect(meetsPasswordRules("kitchen42")).toBe(true);
	});

	it("counts letters outside A–Z", () => {
		expect(meetsPasswordRules("épicerie1")).toBe(true);
		expect(meetsPasswordRules("مطبخ12345")).toBe(true);
	});

	it("does not apply new-password rules to log-in", () => {
		expect(
			signInSchema.safeParse({ email: "a@b.dz", password: "old" }).success,
		).toBe(true);
	});
});
