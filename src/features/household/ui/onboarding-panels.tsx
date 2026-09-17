import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useTranslation } from "~/shared/i18n";
import { toMessageKey } from "~/shared/lib/errors";
import { Button } from "~/shared/ui/button";
import { Field } from "~/shared/ui/field";
import { acceptInviteFn, createHouseholdFn } from "../index";

export function CreateHouseholdPanel() {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const [name, setName] = useState("");

	const create = useMutation({
		mutationFn: (value: string) => createHouseholdFn({ data: { name: value } }),
		onSuccess: ({ householdId }) =>
			navigate({ to: "/h/$householdId", params: { householdId } }),
	});

	return (
		<form
			className="flex flex-col gap-4 rounded-lg border border-line bg-surface-raised p-4"
			onSubmit={(event) => {
				event.preventDefault();
				create.mutate(name);
			}}
		>
			<div className="flex flex-col gap-1">
				<h2 className="font-semibold">{t("household.create")}</h2>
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
				error={create.error ? t(toMessageKey(create.error)) : undefined}
			/>
			<Button type="submit" size="xl" disabled={create.isPending}>
				{t("household.createAction")}
			</Button>
		</form>
	);
}

export function JoinHouseholdPanel() {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const [code, setCode] = useState("");

	const join = useMutation({
		mutationFn: (value: string) => acceptInviteFn({ data: { code: value } }),
		onSuccess: ({ householdId }) =>
			navigate({ to: "/h/$householdId", params: { householdId } }),
	});

	return (
		<form
			className="flex flex-col gap-4 rounded-lg border border-line bg-surface-raised p-4"
			onSubmit={(event) => {
				event.preventDefault();
				join.mutate(code);
			}}
		>
			<div className="flex flex-col gap-1">
				<h2 className="font-semibold">{t("household.join")}</h2>
				<p className="text-sm text-content-muted">
					{t("household.joinSubtitle")}
				</p>
			</div>
			<Field
				label={t("household.codeLabel")}
				name="code"
				required
				autoCapitalize="characters"
				className="[&_input]:font-mono [&_input]:tracking-widest"
				value={code}
				onChange={(event) => setCode(event.target.value.toUpperCase())}
				error={join.error ? t(toMessageKey(join.error)) : undefined}
			/>
			<Button
				type="submit"
				size="xl"
				variant="outline"
				disabled={join.isPending}
			>
				{t("household.joinAction")}
			</Button>
		</form>
	);
}
