"use client";

import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { Avatar } from "@/components/avatar";
import { localeNames, locales } from "@/i18n/config";
import { avatarChoices, memberColors, themes, type Profile } from "@/lib/profile";
import { saveProfile, type SaveState } from "./actions";

const themeLabel = { system: "themeSystem", light: "themeLight", dark: "themeDark" } as const;

export function ProfileForm({ initial }: { initial: Profile }) {
  const t = useTranslations("Profile");
  const [draft, setDraft] = useState(initial);
  const [state, action, pending] = useActionState<SaveState, FormData>(saveProfile, { status: "idle" });
  const set = <K extends keyof Profile>(key: K, value: Profile[K]) => setDraft((d) => ({ ...d, [key]: value }));

  return (
    <form action={action} className="space-y-8">
      <div className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-5">
        <Avatar avatar={draft.avatar} color={draft.color} size="lg" />
        <div>
          <p className="text-xs uppercase tracking-wide text-muted">{t("preview")}</p>
          <p className="text-2xl font-semibold" style={{ color: draft.color }}>
            {draft.displayName || "…"}
          </p>
        </div>
      </div>

      <label className="block">
        <span className="text-sm font-medium">{t("displayName")}</span>
        <input
          name="displayName"
          required
          maxLength={40}
          value={draft.displayName}
          onChange={(e) => set("displayName", e.target.value)}
          placeholder={t("displayNamePlaceholder")}
          className="mt-2 w-full rounded-xl border border-border bg-surface px-4 py-3"
        />
      </label>

      <fieldset>
        <legend className="text-sm font-medium">{t("avatar")}</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {avatarChoices.map((emoji) => (
            <label key={emoji} className="cursor-pointer">
              <input
                type="radio"
                name="avatar"
                value={emoji}
                checked={draft.avatar === emoji}
                onChange={() => set("avatar", emoji)}
                className="peer sr-only"
              />
              <span className="flex size-12 items-center justify-center rounded-xl border border-border text-2xl peer-checked:border-foreground peer-checked:bg-background peer-focus-visible:ring-2">
                {emoji}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-medium">{t("color")}</legend>
        <div className="mt-2 flex flex-wrap gap-3">
          {memberColors.map((color) => (
            <label key={color} className="cursor-pointer">
              <input
                type="radio"
                name="color"
                value={color}
                checked={draft.color === color}
                onChange={() => set("color", color)}
                className="peer sr-only"
              />
              <span
                className="block size-10 rounded-full ring-offset-2 ring-offset-background peer-checked:ring-2 peer-focus-visible:ring-2"
                style={{ backgroundColor: color, ["--tw-ring-color" as string]: color }}
              />
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-6 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-medium">{t("language")}</span>
          <select
            name="locale"
            value={draft.locale}
            onChange={(e) => set("locale", e.target.value as Profile["locale"])}
            className="mt-2 w-full rounded-xl border border-border bg-surface px-4 py-3"
          >
            {locales.map((l) => (
              <option key={l} value={l} lang={l}>
                {localeNames[l]}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-medium">{t("theme")}</span>
          <select
            name="theme"
            value={draft.theme}
            onChange={(e) => set("theme", e.target.value as Profile["theme"])}
            className="mt-2 w-full rounded-xl border border-border bg-surface px-4 py-3"
          >
            {themes.map((th) => (
              <option key={th} value={th}>
                {t(themeLabel[th])}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="rounded-xl bg-foreground px-5 py-3 font-medium text-background disabled:opacity-60"
        >
          {pending ? t("saving") : t("save")}
        </button>
        <p role="status" className="text-sm text-muted">
          {state.status === "saved" ? t("saved") : state.status === "error" ? t("error") : null}
        </p>
      </div>
    </form>
  );
}
