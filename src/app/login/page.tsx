import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { LoginForm } from "./login-form";

export default async function LoginPage() {
  const t = await getTranslations("Login");
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">{t("title")}</h1>
      {isSupabaseConfigured ? (
        <>
          <p className="mt-1 mb-8 text-muted">{t("subtitle")}</p>
          <LoginForm />
        </>
      ) : (
        <p className="mt-4 text-muted">
          {t("notConfigured")}{" "}
          <Link href="/" className="underline">
            →
          </Link>
        </p>
      )}
    </div>
  );
}
