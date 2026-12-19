"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { LOCALE_COOKIE } from "@/i18n/config";
import { parseProfile, PROFILE_COOKIE, THEME_COOKIE } from "@/lib/profile";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type SaveState = { status: "idle" | "saved" | "error" };

const YEAR = 60 * 60 * 24 * 365;

export async function saveProfile(_prev: SaveState, formData: FormData): Promise<SaveState> {
  const profile = parseProfile({
    displayName: formData.get("displayName"),
    avatar: formData.get("avatar"),
    color: formData.get("color"),
    locale: formData.get("locale"),
    theme: formData.get("theme"),
  });
  if (!profile.displayName) return { status: "error" };

  const supabase = await createSupabaseServerClient();
  const jar = await cookies();

  if (supabase) {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return { status: "error" };
    const { error } = await supabase
      .from("members")
      .update({
        display_name: profile.displayName,
        avatar: profile.avatar,
        color: profile.color,
        locale: profile.locale,
        theme: profile.theme,
      })
      .eq("user_id", auth.user.id);
    if (error) return { status: "error" };
  } else {
    jar.set(PROFILE_COOKIE, JSON.stringify(profile), { maxAge: YEAR, sameSite: "lax", path: "/" });
  }

  // Language and theme are read before any data loads, so they live in cookies too.
  jar.set(LOCALE_COOKIE, profile.locale, { maxAge: YEAR, sameSite: "lax", path: "/" });
  jar.set(THEME_COOKIE, profile.theme, { maxAge: YEAR, sameSite: "lax", path: "/" });
  revalidatePath("/", "layout");
  return { status: "saved" };
}
