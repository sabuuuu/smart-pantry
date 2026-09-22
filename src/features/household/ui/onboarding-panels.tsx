import { useMutation } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { useNotify } from "~/shared/hooks/use-notify";
import { useTranslation } from "~/shared/i18n";
import { Button } from "~/shared/ui/button";
import { Field } from "~/shared/ui/field";
import { acceptInviteFn, createHouseholdFn } from "../index";

export function CreateHouseholdPanel() {
	const { t } = useTranslation();
	const notify = useNotify();
	const router = useRouter();
	const [name, setName] = useState("");

	const create = useMutation({
		mutationFn: (value: string) => createHouseholdFn({ data: { name: value } }),
		onSuccess: async ({ householdId }) => {
			notify.success("toast.householdCreated");
			await router.invalidate();
			router.navigate({ to: "/h/$householdId", params: { householdId } });
		},
		onError: (error) => notify.error(error),
	});

	return (
		<form
			className="flex flex-col gap-4 squircle squircle-m3 bg-surface-raised p-5 shadow-soft"
			onSubmit={(event) => {
				event.preventDefault();
				create.mutate(name);
			}}
		>
			<div className="flex flex-col gap-1">
				<h2 className="font-display text-base font-semibold text-content-strong">
					{t("household.create")}
				</h2>
				<p className="text-sm text-content-muted">
					{t("household.createSubtitle")}
				</p>
			</div>
			<Field
				label={t("household.nameLabel")}
				placeholder={t("household.namePlaceholder")}
				name="name"
				required
				maxLength={60}
				value={name}
				onChange={(event) => setName(event.target.value)}
			/>
			<Button type="submit" size="xl" loading={create.isPending}>
				{t("household.createAction")}
			</Button>
		</form>
	);
}

export function JoinHouseholdPanel() {
	const { t } = useTranslation();
	const notify = useNotify();
	const router = useRouter();
	const [code, setCode] = useState("");

	const join = useMutation({
		mutationFn: (value: string) => acceptInviteFn({ data: { code: value } }),
		onSuccess: async ({ householdId }) => {
			notify.success("toast.inviteAccepted");
			await router.invalidate();
			router.navigate({ to: "/h/$householdId", params: { householdId } });
		},
		onError: (error) => notify.error(error),
	});

	return (
		<form
			className="flex flex-col gap-4 squircle squircle-m3 bg-surface-raised p-5 shadow-soft"
			onSubmit={(event) => {
				event.preventDefault();
				join.mutate(code);
			}}
		>
			<div className="flex flex-col gap-1">
				<h2 className="font-display text-base font-semibold text-content-strong">
					{t("household.join")}
				</h2>
				<p className="text-sm text-content-muted">
					{t("household.joinSubtitle")}
				</p>
			</div>
			<Field
				label={t("household.codeLabel")}
				placeholder={t("household.codePlaceholder")}
				name="code"
				required
				autoCapitalize="characters"
				className="[&_input]:text-center [&_input]:font-display [&_input]:font-bold [&_input]:tracking-[0.25em] [&_input]:uppercase"
				value={code}
				onChange={(event) => setCode(event.target.value.toUpperCase())}
			/>
			<Button
				type="submit"
				size="xl"
				variant="outline"
				loading={join.isPending}
			>
				{t("household.joinAction")}
			</Button>
		</form>
	);
}
