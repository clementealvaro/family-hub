import { defaultLocale, isLocale, type Locale } from "@/i18n/config";

export const themes = ["system", "light", "dark"] as const;
export type Theme = (typeof themes)[number];

// Each member owns one colour; it marks their events, chores and avatar everywhere.
export const memberColors = [
  "#2563eb", // blue
  "#db2777", // pink
  "#059669", // green
  "#d97706", // amber
  "#7c3aed", // violet
  "#dc2626", // red
  "#0891b2", // cyan
  "#4b5563", // slate
] as const;

export const avatarChoices = ["🦊", "🐻", "🐼", "🦉", "🐢", "🐙", "🌻", "🚀", "☕", "🎸", "📚", "🌙"] as const;

export type Profile = {
  displayName: string;
  avatar: string;
  color: string;
  locale: Locale;
  theme: Theme;
};

export const defaultProfile: Profile = {
  displayName: "",
  avatar: avatarChoices[0],
  color: memberColors[0],
  locale: defaultLocale,
  theme: "system",
};

export const PROFILE_COOKIE = "fh_profile";
export const THEME_COOKIE = "fh_theme";

const HEX = /^#[0-9a-f]{6}$/i;

/** Validates untrusted input (form data, cookies, DB rows) into a Profile. */
export function parseProfile(input: Partial<Record<keyof Profile, unknown>>): Profile {
  const name = typeof input.displayName === "string" ? input.displayName.trim().slice(0, 40) : "";
  const avatar =
    typeof input.avatar === "string" && input.avatar.length > 0 && input.avatar.length <= 8
      ? input.avatar
      : defaultProfile.avatar;
  const color = typeof input.color === "string" && HEX.test(input.color) ? input.color : defaultProfile.color;
  const locale = isLocale(input.locale) ? input.locale : defaultProfile.locale;
  const theme = (themes as readonly unknown[]).includes(input.theme) ? (input.theme as Theme) : "system";
  return { displayName: name, avatar, color, locale, theme };
}
