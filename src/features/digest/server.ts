/**
 * The digest feature's server-side public surface (per D16).
 */

export {
	type FormatDigestInput,
	type FormattedDigest,
	formatMorningDigest,
} from "./services/digest-formatter";
export {
	type GenerateDigestOptions,
	generateMorningDigest,
} from "./services/digest-service";
