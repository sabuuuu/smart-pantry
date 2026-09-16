import { randomBytes } from "node:crypto";
import { type Executor, getDb } from "~/db/client";
import type { MemberRole } from "~/db/schema";
import {
	ConflictError,
	ForbiddenError,
	NotFoundError,
} from "~/shared/lib/errors";
import {
	findInviteByCode,
	insertInvite,
	markInviteAccepted,
} from "../db/invite-queries";
import { insertMembership } from "../db/membership-queries";
import { type Ctx, isAdmin } from "../types";

const INVITE_TTL_DAYS = 7;

/** Unambiguous in handwriting and over the phone: no O/0, I/1, U/V. */
const ALPHABET = "ABCDEFGHJKLMNPQRSTWXYZ23456789";
const CODE_LENGTH = 10;

export function generateInviteCode(): string {
	const bytes = randomBytes(CODE_LENGTH);
	let code = "";
	for (const byte of bytes) {
		// Modulo bias is irrelevant at 30 symbols over a 10-char code.
		code += ALPHABET[byte % ALPHABET.length];
	}
	return code;
}

export async function createInvite(
	ctx: Ctx,
	input: { email?: string | null; role: MemberRole },
	exec: Executor = getDb(),
) {
	if (!isAdmin(ctx)) {
		throw new ForbiddenError(
			`Role ${ctx.role} may not invite to household ${ctx.householdId}`,
		);
	}
	// An admin must not be able to mint an owner and take over the household.
	if (input.role === "owner") {
		throw new ForbiddenError("Ownership is transferred, never invited");
	}

	const expiresAt = new Date(
		Date.now() + INVITE_TTL_DAYS * 24 * 60 * 60 * 1000,
	);
	const [invite] = await insertInvite(
		ctx,
		{
			code: generateInviteCode(),
			email: input.email?.trim().toLowerCase() ?? null,
			role: input.role,
			expiresAt,
		},
		exec,
	);
	if (!invite) throw new Error("Invite insert returned no row");
	return invite;
}

/**
 * Turns a code into a membership. Every check happens here, because the caller
 * has no Ctx yet by definition — an invite is how an outsider gets one.
 */
export async function acceptInvite(
	user: { id: string; email: string | null },
	code: string,
	exec: Executor = getDb(),
): Promise<Ctx> {
	const invite = await findInviteByCode(code.trim().toUpperCase(), exec);
	if (!invite) throw new NotFoundError(`No invite with code ${code}`);

	if (invite.acceptedBy !== null) {
		throw new ConflictError("error.inviteUsed", `Invite ${code} already used`);
	}
	if (invite.expiresAt.getTime() <= Date.now()) {
		throw new ConflictError("error.inviteExpired", `Invite ${code} expired`);
	}
	if (
		invite.email !== null &&
		invite.email !== user.email?.trim().toLowerCase()
	) {
		throw new ConflictError(
			"error.inviteWrongEmail",
			`Invite ${code} is restricted to a different address`,
		);
	}

	return exec.transaction(async (tx) => {
		// Claiming the row is the single-use gate: the WHERE clause only matches
		// while accepted_by is null, so concurrent accepts cannot both win.
		const [claimed] = await markInviteAccepted(invite.code, user.id, tx);
		if (!claimed) {
			throw new ConflictError(
				"error.inviteUsed",
				`Invite ${code} was claimed concurrently`,
			);
		}
		await insertMembership(
			{
				householdId: invite.householdId,
				userId: user.id,
				role: invite.role,
			},
			tx,
		);
		return {
			userId: user.id,
			householdId: invite.householdId,
			role: invite.role,
		};
	});
}
