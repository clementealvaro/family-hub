export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** Without Supabase credentials the app runs in local demo mode (profile kept in a cookie). */
export const isSupabaseConfigured = supabaseUrl.length > 0 && supabaseAnonKey.length > 0;
