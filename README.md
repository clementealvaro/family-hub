# Family Hub

A private home organizer for the family: a wall dashboard plus the same app on every phone.
Chores, shopping list, calendar, notes, budget and photos, in English and Ukrainian.

**Status: phase 0 (foundation).** Profiles, languages, sign-in, households and the dashboard shell
work today. Chores, shopping, agenda and notes arrive in phase 1.

## Stack

- Next.js 16 (App Router) + TypeScript + Tailwind CSS 4, installable as a PWA
- [next-intl](https://next-intl.dev) for English (`en`) and Ukrainian (`uk`); each member picks a language in their profile
- Supabase (Postgres, Auth with magic links, Realtime, Row Level Security), EU region
- Open-Meteo for weather (free for non-commercial use, attribution shown on the card)
- Hosting on Vercel

## Run locally

```bash
npm install
cp .env.example .env.local   # leave Supabase empty to use demo mode
npm run dev
```

Without Supabase credentials the app runs in **demo mode**: your profile is kept in a cookie on this device,
so you can try the dashboard, the profile editor and both languages before any account exists.

## Connect Supabase

1. Create a project at [supabase.com](https://supabase.com), region **West EU (Ireland)**.
2. In the SQL editor, run `supabase/migrations/20261219000000_households_and_members.sql`
   (or `supabase db push` with the Supabase CLI).
3. Authentication → URL configuration: set the site URL to your deployed address and add
   `https://<your-domain>/auth/callback` and `http://localhost:3000/auth/callback` as redirect URLs.
4. Copy the project URL (`https://<project-id>.supabase.co`) and the **Publishable key** from Settings → API Keys
   (the legacy anon key also works) into `.env.local` and into Vercel. Never use the secret key here.

The first adult signs in, creates the household and gets an invite code on their profile page.
The second adult signs in and joins with that code.

## Deploy to Vercel

Import the GitHub repository in Vercel and set the variables from `.env.example`.
Every push to `main` deploys; pull requests get preview URLs.

## Wall display

Phase 0 targets a monitor without touch: any small computer (Raspberry Pi, mini PC) running Chromium in kiosk mode.

```bash
chromium --kiosk --noerrdialogs --disable-session-crashed-bubble https://<your-domain>/
```

Pairing the display as a "household device" (no personal login on the wall) comes with phase 1.
A touch tablet with a per-person PIN comes in phase 2.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript, no output |
| `npm run check:i18n` | Fails if `messages/en.json` and `messages/uk.json` differ in keys |

## Roadmap

0. Foundation: repo, auth, households, profiles, en/uk ← **here**
1. Kitchen-fridge MVP: native calendar with ICS feed for phones, recurring chores with rotation (Grocy-style), live shopping list, notes board, paired wall display
2. Photos and tablet: photo uploads and idle slideshow, touch tablet with PIN, optional import of work calendars
3. Money, food, house: budget in EUR, weekly meal plan feeding the shopping list, Web Push, Home Assistant integration
4. Extras: AI import of events from photos/PDFs/emails, voice, points and rewards, message translation
