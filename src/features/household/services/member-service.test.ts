import { describe, expect, it } from "vitest";
import { canChangeMemberRole, canRemoveMember } from "./member-service";

describe("canChangeMemberRole", () => {
	it("lets owners promote members and demote admins", () => {
		expect(
			canChangeMemberRole({
				actorRole: "owner",
				actorUserId: "u1",
				targetRole: "member",
				targetUserId: "u2",
				nextRole: "admin",
			}),
		).toBe(true);
		expect(
			canChangeMemberRole({
				actorRole: "owner",
				actorUserId: "u1",
				targetRole: "admin",
				targetUserId: "u2",
				nextRole: "member",
			}),
		).toBe(true);
	});

	it("blocks admins, members, self-edits, and owner promotion/demotion", () => {
		expect(
			canChangeMemberRole({
				actorRole: "admin",
				actorUserId: "u1",
				targetRole: "member",
				targetUserId: "u2",
				nextRole: "admin",
			}),
		).toBe(false);
		expect(
			canChangeMemberRole({
				actorRole: "member",
				actorUserId: "u1",
				targetRole: "member",
				targetUserId: "u2",
				nextRole: "admin",
			}),
		).toBe(false);
		expect(
			canChangeMemberRole({
				actorRole: "owner",
				actorUserId: "u1",
				targetRole: "owner",
				targetUserId: "u1",
				nextRole: "member",
			}),
		).toBe(false);
		expect(
			canChangeMemberRole({
				actorRole: "owner",
				actorUserId: "u1",
				targetRole: "admin",
				targetUserId: "u2",
				nextRole: "owner",
			}),
		).toBe(false);
	});
});

describe("canRemoveMember", () => {
	it("allows owners to remove admins and members, never owners or themselves", () => {
		expect(
			canRemoveMember({
				actorRole: "owner",
				actorUserId: "u1",
				targetRole: "admin",
				targetUserId: "u2",
			}),
		).toBe(true);
		expect(
			canRemoveMember({
				actorRole: "owner",
				actorUserId: "u1",
				targetRole: "member",
				targetUserId: "u2",
			}),
		).toBe(true);
		expect(
			canRemoveMember({
				actorRole: "owner",
				actorUserId: "u1",
				targetRole: "owner",
				targetUserId: "u2",
			}),
		).toBe(false);
		expect(
			canRemoveMember({
				actorRole: "owner",
				actorUserId: "u1",
				targetRole: "owner",
				targetUserId: "u1",
			}),
		).toBe(false);
	});

	it("allows admins to remove members only, not other admins or owners", () => {
		expect(
			canRemoveMember({
				actorRole: "admin",
				actorUserId: "u1",
				targetRole: "member",
				targetUserId: "u2",
			}),
		).toBe(true);
		expect(
			canRemoveMember({
				actorRole: "admin",
				actorUserId: "u1",
				targetRole: "admin",
				targetUserId: "u2",
			}),
		).toBe(false);
		expect(
			canRemoveMember({
				actorRole: "admin",
				actorUserId: "u1",
				targetRole: "owner",
				targetUserId: "u2",
			}),
		).toBe(false);
	});
});
