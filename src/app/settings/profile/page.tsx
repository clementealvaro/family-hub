import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getSession } from "@/lib/current-member";
import { ProfileForm } from "./profile-form";

export default async function ProfilePage() {
  const session = await getSession();
  if (session.mode === "signed-out") redirect("/login");
  if (session.mode === "no-household") redirect("/setup");
  const [t, tSetup] = await Promise.all([getTranslations("Profile"), getTranslations("Setup")]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight">{t("title")}</h1>
      <p className="mt-1 text-muted">{t("subtitle")}</p>
      <div className="mt-8">
        <ProfileForm initial={session.profile} />
      </div>
      {session.mode === "member" ? (
        <p className="mt-10 rounded-xl border border-dashed border-border px-4 py-3 text-sm text-muted">
          {tSetup("inviteHint", { code: session.household.inviteCode })}
        </p>
      ) : null}
    </div>
  );
}
