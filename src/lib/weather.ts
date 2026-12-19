import "server-only";

// Open-Meteo: free for non-commercial use, no API key, attribution required (CC BY 4.0).
const ENDPOINT = "https://api.open-meteo.com/v1/forecast";

export type WeatherKind = "clear" | "partlyCloudy" | "cloudy" | "fog" | "drizzle" | "rain" | "snow" | "showers" | "thunder";

export type Weather = {
  current: { temperature: number; apparent: number; wind: number; kind: WeatherKind };
  days: { date: string; max: number; min: number; kind: WeatherKind }[];
};

/** Maps WMO weather interpretation codes to the few kinds the dashboard draws. */
export function weatherKind(code: number): WeatherKind {
  if (code === 0) return "clear";
  if (code <= 2) return "partlyCloudy";
  if (code === 3) return "cloudy";
  if (code === 45 || code === 48) return "fog";
  if (code >= 51 && code <= 57) return "drizzle";
  if ((code >= 61 && code <= 67) || code === 80 || code === 81 || code === 82) return code >= 80 ? "showers" : "rain";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
  if (code >= 95) return "thunder";
  return "cloudy";
}

export const weatherIcon: Record<WeatherKind, string> = {
  clear: "☀️",
  partlyCloudy: "⛅",
  cloudy: "☁️",
  fog: "🌫️",
  drizzle: "🌦️",
  rain: "🌧️",
  snow: "❄️",
  showers: "🌦️",
  thunder: "⛈️",
};

type OpenMeteoResponse = {
  current: { temperature_2m: number; apparent_temperature: number; wind_speed_10m: number; weather_code: number };
  daily: { time: string[]; weather_code: number[]; temperature_2m_max: number[]; temperature_2m_min: number[] };
};

export async function getWeather(latitude: number, longitude: number): Promise<Weather | null> {
  const params = new URLSearchParams({
    latitude: latitude.toFixed(3),
    longitude: longitude.toFixed(3),
    current: "temperature_2m,apparent_temperature,wind_speed_10m,weather_code",
    daily: "weather_code,temperature_2m_max,temperature_2m_min",
    timezone: "auto",
    forecast_days: "4",
  });
  try {
    // Cached for 30 minutes: a wall display refreshing all day stays far below the free limits.
    const res = await fetch(`${ENDPOINT}?${params}`, { next: { revalidate: 1800 } });
    if (!res.ok) return null;
    const data = (await res.json()) as OpenMeteoResponse;
    return {
      current: {
        temperature: Math.round(data.current.temperature_2m),
        apparent: Math.round(data.current.apparent_temperature),
        wind: Math.round(data.current.wind_speed_10m),
        kind: weatherKind(data.current.weather_code),
      },
      days: data.daily.time.map((date, i) => ({
        date,
        max: Math.round(data.daily.temperature_2m_max[i]),
        min: Math.round(data.daily.temperature_2m_min[i]),
        kind: weatherKind(data.daily.weather_code[i]),
      })),
    };
  } catch {
    return null;
  }
}

/** Household coordinates win; otherwise the deployment default (Dublin). */
export function homeCoordinates(latitude: number | null, longitude: number | null) {
  if (latitude !== null && longitude !== null) return { latitude, longitude };
  return {
    latitude: Number(process.env.HOME_LATITUDE ?? 53.35),
    longitude: Number(process.env.HOME_LONGITUDE ?? -6.26),
  };
}
