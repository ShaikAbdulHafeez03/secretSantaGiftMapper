# 🎁 SantaSwap

A free Secret Santa organizer with **QR-code invites**, **host approval**, and **truly private name draws** — nobody (not even the host) can see anyone else's match.

## Two ways to play

### 🎄 Event mode (everyone on their own phone)

1. **Create an event** — name it, set a gift budget, exchange date, and notes. No account needed. You can join your own event as a participant too.
2. **Share the QR code** — the dashboard shows a QR code, a short join code (e.g. `XK4P9M`), and a shareable link. People scan or tap, enter their name and an optional wishlist.
3. **Approve the guest list** — everyone who joins appears in your pending list. Approve real participants, remove duplicates or gate-crashers. The list updates live.
4. **Draw names** — one tap locks the event and secretly assigns matches (guaranteed nobody draws themselves). Each participant's page updates automatically and they tap a gift box 🎁 to privately reveal their match, along with the wishlist, budget, and date.

Assignments are generated server-side and each person can only ever fetch their own — the host has no way to peek, so they can play too.

### ⚡ Quick Draw mode (one phone, offline)

Everyone's in the same room? Add all the names on one phone, then pass it around. Each person taps "I'm ___", privately sees their match, hides it, and passes on. Nothing is stored and nothing leaves the device.

## Tech stack

- **React 19** + **Vite 7** + **Tailwind CSS 4** (with the React Compiler)
- **React Router** for pages, **qrcode.react** for QR codes, **canvas-confetti** for celebrations
- **Supabase (Postgres)** as the backend — tables are fully locked down with RLS and all access goes through `SECURITY DEFINER` RPC functions keyed by secret tokens:
  - hosts hold a `host_token` (kept in their browser's localStorage)
  - participants hold their own `participant_token`
  - `get_my_view(token)` returns only *your* assignment; there is no API that lists assignments
- The draw uses a random single-cycle permutation, so a self-match is impossible.

## Running locally

```bash
npm install
npm run dev
```

The app ships pointing at a hosted Supabase project (the publishable key in
`src/lib/supabase.js` is safe to expose). To use your own project, apply
`supabase/migrations/20260705_santaswap_core.sql` via the Supabase dashboard or CLI and set:

```
VITE_SUPABASE_URL=https://<your-project>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

## Installable app (PWA)

SantaSwap is a full PWA: on a deployed HTTPS site, Chrome/Edge show an **Install app**
option (desktop omnibox icon / Android install banner) instead of just "Add to Home
Screen", complete with the SantaSwap gift logo, splash screen, and app shortcuts
(Host an Event / Quick Draw). The service worker precaches the app shell so it loads
instantly and Quick Draw works offline.

Icons are generated from an inline SVG — tweak the art in `scripts/generate-icons.mjs`
and run `node scripts/generate-icons.mjs` to regenerate `public/icons/`.

> The install prompt only appears over **HTTPS** (or localhost) — it won't show on a
> plain `http://` LAN address.

## Deploying

Any static host works. `vercel.json` is included so SPA routes (e.g. `/e/CODE`) resolve on
Vercel. After deploying, update the canonical URL in `index.html`, `public/robots.txt`,
and `public/sitemap.xml` to your real domain (currently a `santaswap.app` placeholder).

## SEO

- Full meta/Open Graph/Twitter tags plus `WebApplication` and `FAQPage` JSON-LD in `index.html`
- Per-route titles and descriptions via `usePageMeta`
- `robots.txt` keeps crawlers out of private event pages; `sitemap.xml` covers the public ones
