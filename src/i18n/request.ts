import { cookies } from "next/headers";
import { getRequestConfig } from "next-intl/server";
import { defaultLocale, isLocale, LOCALE_COOKIE } from "./config";

// The locale comes from the signed-in member's profile, mirrored into a cookie
// when the profile is saved. There is no locale segment in the URL on purpose:
// the wall display and each phone share the same addresses.
export default getRequestConfig(async () => {
  const stored = (await cookies()).get(LOCALE_COOKIE)?.value;
  const locale = isLocale(stored) ? stored : defaultLocale;
  return {
    locale,
    // Phase 1 reads this from the household; Europe/Dublin until then.
    timeZone: process.env.HOME_TIMEZONE ?? "Europe/Dublin",
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
