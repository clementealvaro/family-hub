"use server";

import { headers } from "next/headers";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type LoginState = { status: "idle" | "sent" | "error"; code?: string };

export async function sendMagicLink(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const supabase = await createSupabaseServerClient();
  if (!supabase || !email.includes("@")) return { status: "error" };

  const h = await headers();
  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host")}`;
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${origin}/auth/callback` },
  });
  if (error) {
    // Visible in the Vercel function logs; the code is also shown to help diagnose setup problems.
    console.error("signInWithOtp failed", { status: error.status, code: error.code, message: error.message });
    return { status: "error", code: error.code ?? String(error.status ?? "unknown") };
  }
  return { status: "sent" };
}
