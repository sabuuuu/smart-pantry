import { useMemo } from "react";
import toast from "react-hot-toast";
import { type MessageKey, type Messages, useTranslation } from "~/shared/i18n";
import { toMessageKey } from "~/shared/lib/errors";

type Key = MessageKey<Messages>;

/**
 * Toasts, always through `t()`.
 *
 * Takes message keys rather than strings so a toast can never ship an
 * untranslated literal, and so `error()` can accept a thrown error directly —
 * `toMessageKey` already turns a server error into a key the catalog knows,
 * falling back to the generic message for anything it does not recognise.
 */
export function useNotify() {
	const { t } = useTranslation();

	return useMemo(
		() => ({
			success: (key: Key) => toast.success(t(key)),
			info: (key: Key) => toast(t(key)),
			error: (error: unknown) => toast.error(t(toMessageKey(error))),
			/** For a failure with a known cause, skipping the error-to-key mapping. */
			errorKey: (key: Key) => toast.error(t(key)),
		}),
		[t],
	);
}
