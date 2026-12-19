import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Avatar } from "@/components/avatar";
import { Clock } from "@/components/clock";
import { WeatherCard } from "@/components/weather-card";
import { getSession } from "@/lib/current-member";
import { homeCoordinates } from "@/lib/weather";

function Panel({ title, note }: { title: string; note: string }) {
  return (
    <section className="rounded-2xl border border-border bg-surface p-5">
      <h2 className="text-sm font-medium uppercase tracking-wide text-muted">{title}</h2>
      <p className="mt-6 text-sm text-muted">{note}</p>
    </section>
  );
}

export default async function DashboardPage() {
  const session = await getSession();
  if (session.mode === "signed-out") redirect("/login");
  if (session.mode === "no-household") redirect("/setup");

  const t = await getTranslations("Dashboard");
  const coords = homeCoordinates(
    session.mode === "member" ? session.household.latitude : null,
    session.mode === "member" ? session.household.longitude : null,
  );
  const name = session.profile.displayName;

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      {session.mode === "demo" ? (
        <p className="rounded-xl border border-dashed border-border px-4 py-2 text-sm text-muted">{t("demoMode")}</p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-border bg-surface p-5 lg:col-span-2">
          <p className="text-lg text-muted">{name ? t("greeting", { name }) : t("greetingAnonymous")}</p>
          <div className="mt-2">
            <Clock />
          </div>
          <div className="mt-6">
            <h2 className="text-sm font-medium uppercase tracking-wide text-muted">{t("family")}</h2>
            <ul className="mt-3 flex flex-wrap gap-4">
              {session.housemates.map((m) => (
                <li key={m.id} className="flex items-center gap-2">
                  <Avatar avatar={m.avatar} color={m.color} label={m.displayName} />
                  <span className="text-sm">{m.displayName}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
        <WeatherCard latitude={coords.latitude} longitude={coords.longitude} />
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <Panel title={t("agenda")} note={t("comingSoon")} />
        <Panel title={t("chores")} note={t("comingSoon")} />
        <Panel title={t("shopping")} note={t("comingSoon")} />
        <Panel title={t("notes")} note={t("comingSoon")} />
      </div>
    </div>
  );
}
