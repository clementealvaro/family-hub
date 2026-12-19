"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isLocale, LOCALE_COOKIE } from "@/i18n/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type SetupState = { status: "idle" | "error" };

export async function setupHousehold(_prev: SetupState, formData: FormData): Promise<SetupState> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { status: "error" };

  const memberName = String(formData.get("memberName") ?? "").trim().slice(0, 40);
  const jar = await cookies();
  const cookieLocale = jar.get(LOCALE_COOKIE)?.value;
  const locale = isLocale(cookieLocale) ? cookieLocale : "en";
  if (!memberName) return { status: "error" };

  const intent = formData.get("intent");
  const { error } =
    intent === "join"
      ? await supabase.rpc("join_household", {
          code: String(formData.get("inviteCode") ?? ""),
          member_name: memberName,
          member_locale: locale,
        })
      : await supabase.rpc("create_household", {
          household_name: String(formData.get("householdName") ?? "").trim().slice(0, 60),
          member_name: memberName,
          member_locale: locale,
        });
  if (error) return { status: "error" };
  redirect("/settings/profile");
}
