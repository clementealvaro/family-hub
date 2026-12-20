"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { sendMagicLink, type LoginState } from "./actions";

export function LoginForm() {
  const t = useTranslations("Login");
  const [state, action, pending] = useActionState<LoginState, FormData>(sendMagicLink, { status: "idle" });

  if (state.status === "sent") return <p className="rounded-xl bg-surface p-4">{t("sent")}</p>;

  return (
    <form action={action} className="space-y-4">
      <label className="block">
        <span className="text-sm font-medium">{t("email")}</span>
        <input
          type="email"
          name="email"
          required
          autoComplete="email"
          className="mt-2 w-full rounded-xl border border-border bg-surface px-4 py-3"
        />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-foreground px-5 py-3 font-medium text-background disabled:opacity-60"
      >
        {t("send")}
      </button>
      {state.status === "error" ? (
        <p className="text-sm text-red-600">
          {t("error")}
          {state.code ? <code className="ml-2 text-xs opacity-80">({state.code})</code> : null}
        </p>
      ) : null}
    </form>
  );
}
