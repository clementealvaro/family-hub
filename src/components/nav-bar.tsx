import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Avatar } from "@/components/avatar";
import { getSession } from "@/lib/current-member";

export async function NavBar() {
  const [t, session] = await Promise.all([getTranslations("Nav"), getSession()]);
  const profile = session.mode === "member" || session.mode === "demo" ? session.profile : null;

  return (
    <header className="border-b border-border bg-surface/80 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="font-semibold tracking-tight">
          Family Hub
        </Link>
        <Link href="/" className="text-sm text-muted hover:text-foreground">
          {t("dashboard")}
        </Link>
        <div className="ml-auto flex items-center gap-3">
          {profile ? (
            <Link href="/settings/profile" className="flex items-center gap-2 text-sm">
              <Avatar avatar={profile.avatar} color={profile.color} size="sm" />
              <span className="hidden sm:inline">{profile.displayName || t("profile")}</span>
            </Link>
          ) : null}
          {session.mode === "signed-out" ? (
            <Link href="/login" className="text-sm font-medium">
              {t("signIn")}
            </Link>
          ) : null}
          {session.mode === "member" || session.mode === "no-household" ? (
            <form action="/auth/signout" method="post">
              <button className="text-sm text-muted hover:text-foreground">{t("signOut")}</button>
            </form>
          ) : null}
        </div>
      </nav>
    </header>
  );
}
