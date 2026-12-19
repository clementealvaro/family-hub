import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getSession } from "@/lib/current-member";
import { SetupForms } from "./setup-form";

export default async function SetupPage() {
  const session = await getSession();
  if (session.mode !== "no-household") redirect("/");
  const t = await getTranslations("Setup");
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="mb-8 text-3xl font-semibold tracking-tight">{t("title")}</h1>
      <SetupForms />
    </div>
  );
}
