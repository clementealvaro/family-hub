@AGENTS.md

# Project conventions

- Everything user-facing is in English and Ukrainian. Never hard-code UI text: add the key to both
  `messages/en.json` and `messages/uk.json` (`npm run check:i18n` enforces parity). Use ICU plurals;
  Ukrainian needs `one`, `few`, `many`, `other`.
- Locale and theme come from the member profile, mirrored into the `fh_locale` / `fh_theme` cookies.
  There is no locale segment in URLs.
- Every household-owned table has `household_id` and RLS policies; never query across households,
  and never use the service-role key in code that serves requests.
- Each member has one colour that marks everything that belongs to them.
- Without Supabase env vars the app must keep working in demo mode.
- Migrations live in `supabase/migrations/`, one file per change, never edited after merge.
