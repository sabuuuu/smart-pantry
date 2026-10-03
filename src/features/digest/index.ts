/**
 * The digest feature's client-safe public surface (per D16).
 */

export { digestKeys, useMorningDigest } from "./queries/use-digest";
export { getMorningDigestFn } from "./server/digest-fns";
export type {
	DigestCounts,
	DigestExpiringItem,
	DigestRecipe,
	GetMorningDigestInput,
	MorningDigest,
} from "./types";
export { DigestModal, type DigestModalProps } from "./ui/digest-modal";
