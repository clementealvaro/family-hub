import { getFormatter, getTranslations } from "next-intl/server";
import { getWeather, weatherIcon } from "@/lib/weather";

export async function WeatherCard({ latitude, longitude }: { latitude: number; longitude: number }) {
  const [t, format, weather] = await Promise.all([
    getTranslations("Weather"),
    getFormatter(),
    getWeather(latitude, longitude),
  ]);

  return (
    <section className="rounded-2xl border border-border bg-surface p-5">
      <h2 className="text-sm font-medium uppercase tracking-wide text-muted">{t("title")}</h2>
      {weather ? (
        <>
          <div className="mt-3 flex items-center gap-4">
            <span className="text-5xl" aria-hidden>
              {weatherIcon[weather.current.kind]}
            </span>
            <div>
              <p className="text-4xl font-semibold tabular-nums">{weather.current.temperature}°</p>
              <p className="text-sm text-muted">{t(`code.${weather.current.kind}`)}</p>
            </div>
          </div>
          <p className="mt-2 text-sm text-muted">
            {t("feelsLike", { temp: weather.current.apparent })} · {t("wind", { speed: weather.current.wind })}
          </p>
          <ul className="mt-4 grid grid-cols-4 gap-2 text-center text-sm">
            {weather.days.map((day) => (
              <li key={day.date} className="rounded-xl bg-background py-2">
                <p className="text-muted capitalize">
                  {format.dateTime(new Date(`${day.date}T12:00:00`), { weekday: "short" })}
                </p>
                <p className="text-xl" aria-label={t(`code.${day.kind}`)}>
                  {weatherIcon[day.kind]}
                </p>
                <p className="tabular-nums">
                  {day.max}° <span className="text-muted">{day.min}°</span>
                </p>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="mt-3 text-sm text-muted">{t("unavailable")}</p>
      )}
      <p className="mt-4 text-xs text-muted">
        <a href="https://open-meteo.com/" target="_blank" rel="noreferrer" className="underline">
          {t("attribution")}
        </a>
      </p>
    </section>
  );
}
