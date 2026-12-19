import "server-only";
import { cookies } from "next/headers";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { defaultProfile, parseProfile, PROFILE_COOKIE, type Profile } from "@/lib/profile";

export type Household = { id: string; name: string; inviteCode: string; latitude: number | null; longitude: number | null };
export type Housemate = Pick<Profile, "displayName" | "avatar" | "color"> & { id: string };

export type Session =
  | { mode: "demo"; profile: Profile; housemates: Housemate[] }
  | { mode: "signed-out" }
  | { mode: "no-household"; email: string | null }
  | { mode: "member"; memberId: string; profile: Profile; household: Household; housemates: Housemate[] };

function demoProfile(raw: string | undefined): Profile {
  if (!raw) return defaultProfile;
  try {
    return parseProfile(JSON.parse(raw));
  } catch {
    return defaultProfile;
  }
}

export async function getSession(): Promise<Session> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    const profile = demoProfile((await cookies()).get(PROFILE_COOKIE)?.value);
    return { mode: "demo", profile, housemates: [{ id: "me", ...profile }] };
  }

  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { mode: "signed-out" };

  const { data: me } = await supabase
    .from("members")
    .select("id, household_id, display_name, avatar, color, locale, theme, households(id, name, invite_code, latitude, longitude)")
    .eq("user_id", auth.user.id)
    .maybeSingle();
  if (!me || !me.households) return { mode: "no-household", email: auth.user.email ?? null };

  const house = Array.isArray(me.households) ? me.households[0] : me.households;
  const { data: mates } = await supabase
    .from("members")
    .select("id, display_name, avatar, color")
    .eq("household_id", me.household_id)
    .order("created_at");

  return {
    mode: "member",
    memberId: me.id,
    profile: parseProfile({
      displayName: me.display_name,
      avatar: me.avatar,
      color: me.color,
      locale: me.locale,
      theme: me.theme,
    }),
    household: {
      id: house.id,
      name: house.name,
      inviteCode: house.invite_code,
      latitude: house.latitude,
      longitude: house.longitude,
    },
    housemates: (mates ?? []).map((m) => ({ id: m.id, displayName: m.display_name, avatar: m.avatar, color: m.color })),
  };
}
