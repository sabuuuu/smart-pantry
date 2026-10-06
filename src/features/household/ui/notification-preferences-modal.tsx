import { Bell, Clock, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { useNotify } from "~/shared/hooks/use-notify";
import { useTranslation } from "~/shared/i18n";
import { Button } from "~/shared/ui/button";
import { Input } from "~/shared/ui/input";
import { Label } from "~/shared/ui/label";
import { ResponsiveModal } from "~/shared/ui/responsive-modal";
import {
	useNotificationPreferences,
	useUpdateNotificationPreferences,
} from "../queries/use-notification-preferences";

export type NotificationPreferencesModalProps = {
	readonly householdId: string;
	readonly open: boolean;
	readonly onOpenChange: (open: boolean) => void;
	readonly className?: string;
};

const COMMON_TIMEZONES = [
	"UTC",
	"Europe/Paris",
	"Europe/London",
	"Europe/Berlin",
	"Europe/Madrid",
	"America/New_York",
	"America/Chicago",
	"America/Denver",
	"America/Los_Angeles",
	"America/Montreal",
	"Asia/Tokyo",
	"Australia/Sydney",
];

export function NotificationPreferencesModal({
	householdId,
	open,
	onOpenChange,
	className,
}: NotificationPreferencesModalProps) {
	const { t } = useTranslation();
	const notify = useNotify();

	const { data: prefs, isLoading } = useNotificationPreferences(householdId);
	const updateMutation = useUpdateNotificationPreferences(householdId);

	const [digestEnabled, setDigestEnabled] = useState(true);
	const [digestTime, setDigestTime] = useState("08:00");
	const [timezone, setTimezone] = useState("UTC");
	const [expiryAlertsEnabled, setExpiryAlertsEnabled] = useState(true);
	const [quietHoursEnabled, setQuietHoursEnabled] = useState(true);
	const [quietHoursStart, setQuietHoursStart] = useState("22:00");
	const [quietHoursEnd, setQuietHoursEnd] = useState("07:00");

	useEffect(() => {
		if (prefs) {
			setDigestEnabled(prefs.digestEnabled);
			setDigestTime(prefs.digestTime);
			setTimezone(prefs.timezone);
			setExpiryAlertsEnabled(prefs.expiryAlertsEnabled);
			setQuietHoursEnabled(prefs.quietHoursEnabled);
			setQuietHoursStart(prefs.quietHoursStart);
			setQuietHoursEnd(prefs.quietHoursEnd);
		}
	}, [prefs]);

	const handleSave = async (e: React.FormEvent) => {
		e.preventDefault();
		try {
			await updateMutation.mutateAsync({
				digestEnabled,
				digestTime,
				timezone,
				expiryAlertsEnabled,
				quietHoursEnabled,
				quietHoursStart,
				quietHoursEnd,
			});
			notify.success("household.preferencesSaved");
			onOpenChange(false);
		} catch (error) {
			notify.error(error);
		}
	};

	return (
		<ResponsiveModal
			open={open}
			onOpenChange={onOpenChange}
			title={t("household.notificationsTitle")}
			description={t("household.notificationsSubtitle")}
			size="md"
			className={className}
		>
			{isLoading ? (
				<div className="flex items-center justify-center py-12 text-sm text-content-muted">
					{t("common.loading")}
				</div>
			) : (
				<form onSubmit={handleSave} className="flex flex-col gap-6 py-2">
					{/* Morning Digest Section */}
					<div className="flex flex-col gap-3 p-4 bg-surface-sunken squircle squircle-m18">
						<div className="flex items-start justify-between gap-4">
							<div className="flex items-center gap-2">
								<Sun className="size-4.5 text-accent-gold" />
								<div>
									<Label
										htmlFor="digest-enabled"
										className="font-semibold text-content-strong cursor-pointer"
									>
										{t("household.digestEnabledLabel")}
									</Label>
									<p className="text-xs text-content-muted mt-0.5">
										{t("household.digestEnabledDesc")}
									</p>
								</div>
							</div>
							<input
								id="digest-enabled"
								type="checkbox"
								checked={digestEnabled}
								onChange={(e) => setDigestEnabled(e.target.checked)}
								className="mt-1 size-5 rounded accent-brand cursor-pointer"
							/>
						</div>

						{digestEnabled ? (
							<div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-border-soft">
								<div className="flex flex-col gap-1.5">
									<Label
										htmlFor="digest-time"
										className="text-xs font-medium text-content-strong"
									>
										{t("household.digestTimeLabel")}
									</Label>
									<Input
										id="digest-time"
										type="time"
										value={digestTime}
										onChange={(e) => setDigestTime(e.target.value)}
										className="h-10"
										required
									/>
								</div>
								<div className="flex flex-col gap-1.5">
									<Label
										htmlFor="timezone-select"
										className="text-xs font-medium text-content-strong"
									>
										{t("household.timezoneLabel")}
									</Label>
									<select
										id="timezone-select"
										value={timezone}
										onChange={(e) => setTimezone(e.target.value)}
										className="h-10 px-3 bg-surface text-sm text-content-strong border border-border-soft squircle squircle-m18 outline-none focus:ring-2 focus:ring-ring"
									>
										{COMMON_TIMEZONES.map((tz) => (
											<option key={tz} value={tz}>
												{tz}
											</option>
										))}
									</select>
								</div>
							</div>
						) : null}
					</div>

					{/* Expiry Alerts Section */}
					<div className="flex items-start justify-between gap-4 p-4 bg-surface-sunken squircle squircle-m18">
						<div className="flex items-center gap-2">
							<Clock className="size-4.5 text-status-expired" />
							<div>
								<Label
									htmlFor="expiry-alerts-enabled"
									className="font-semibold text-content-strong cursor-pointer"
								>
									{t("household.expiryAlertsLabel")}
								</Label>
								<p className="text-xs text-content-muted mt-0.5">
									{t("household.expiryAlertsDesc")}
								</p>
							</div>
						</div>
						<input
							id="expiry-alerts-enabled"
							type="checkbox"
							checked={expiryAlertsEnabled}
							onChange={(e) => setExpiryAlertsEnabled(e.target.checked)}
							className="mt-1 size-5 rounded accent-brand cursor-pointer"
						/>
					</div>

					{/* Quiet Hours Section */}
					<div className="flex flex-col gap-3 p-4 bg-surface-sunken squircle squircle-m18">
						<div className="flex items-start justify-between gap-4">
							<div className="flex items-center gap-2">
								<Moon className="size-4.5 text-content-muted" />
								<div>
									<Label
										htmlFor="quiet-hours-enabled"
										className="font-semibold text-content-strong cursor-pointer"
									>
										{t("household.quietHoursLabel")}
									</Label>
									<p className="text-xs text-content-muted mt-0.5">
										{t("household.quietHoursDesc")}
									</p>
								</div>
							</div>
							<input
								id="quiet-hours-enabled"
								type="checkbox"
								checked={quietHoursEnabled}
								onChange={(e) => setQuietHoursEnabled(e.target.checked)}
								className="mt-1 size-5 rounded accent-brand cursor-pointer"
							/>
						</div>

						{quietHoursEnabled ? (
							<div className="grid grid-cols-2 gap-3 pt-2 border-t border-border-soft">
								<div className="flex flex-col gap-1.5">
									<Label
										htmlFor="quiet-start"
										className="text-xs font-medium text-content-strong"
									>
										{t("household.quietHoursStartLabel")}
									</Label>
									<Input
										id="quiet-start"
										type="time"
										value={quietHoursStart}
										onChange={(e) => setQuietHoursStart(e.target.value)}
										className="h-10"
										required
									/>
								</div>
								<div className="flex flex-col gap-1.5">
									<Label
										htmlFor="quiet-end"
										className="text-xs font-medium text-content-strong"
									>
										{t("household.quietHoursEndLabel")}
									</Label>
									<Input
										id="quiet-end"
										type="time"
										value={quietHoursEnd}
										onChange={(e) => setQuietHoursEnd(e.target.value)}
										className="h-10"
										required
									/>
								</div>
							</div>
						) : null}
					</div>

					{/* Submit Button */}
					<div className="flex justify-end gap-2 pt-2">
						<Button
							type="button"
							variant="ghost"
							onClick={() => onOpenChange(false)}
						>
							{t("common.cancel")}
						</Button>
						<Button
							type="submit"
							loading={updateMutation.isPending}
							className="gap-2"
						>
							<Bell className="size-4" />
							{t("household.savePreferences")}
						</Button>
					</div>
				</form>
			)}
		</ResponsiveModal>
	);
}
