"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { setupHousehold, type SetupState } from "./actions";

const input = "mt-2 w-full rounded-xl border border-border bg-surface px-4 py-3";
const button = "rounded-xl bg-foreground px-5 py-3 font-medium text-background disabled:opacity-60";

export function SetupForms() {
  const t = useTranslations("Setup");
  const [state, action, pending] = useActionState<SetupState, FormData>(setupHousehold, { status: "idle" });

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <form action={action} className="space-y-4 rounded-2xl border border-border bg-surface p-5">
        <h2 className="text-lg font-semibold">{t("createTitle")}</h2>
        <input type="hidden" name="intent" value="create" />
        <label className="block">
          <span className="text-sm font-medium">{t("householdName")}</span>
          <input name="householdName" required maxLength={60} className={input} />
        </label>
        <label className="block">
          <span className="text-sm font-medium">{t("yourName")}</span>
          <input name="memberName" required maxLength={40} className={input} />
        </label>
        <button disabled={pending} className={button}>
          {t("create")}
        </button>
      </form>
      <form action={action} className="space-y-4 rounded-2xl border border-border bg-surface p-5">
        <h2 className="text-lg font-semibold">{t("joinTitle")}</h2>
        <input type="hidden" name="intent" value="join" />
        <label className="block">
          <span className="text-sm font-medium">{t("inviteCode")}</span>
          <input name="inviteCode" required className={`${input} uppercase tracking-widest`} />
        </label>
        <label className="block">
          <span className="text-sm font-medium">{t("yourName")}</span>
          <input name="memberName" required maxLength={40} className={input} />
        </label>
        <button disabled={pending} className={button}>
          {t("join")}
        </button>
      </form>
      {state.status === "error" ? <p className="text-sm text-red-600 md:col-span-2">{t("error")}</p> : null}
    </div>
  );
}
