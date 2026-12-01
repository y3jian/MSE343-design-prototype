# TravelBuddy — working prototype

A clickable, stateful React build of the Figma prototype *MSE 343 · Milestone 3 · Group 17*.

## Run it

```bash
cd app
npm install
npm run dev        # http://localhost:5173 — starts at the Login screen
```

`npm run build` produces a static site in `dist/` (any static host works; configure SPA fallback to `index.html`).

Go to **`/reset`** at any time to clear all prototype state and start again from Login.

## How it maps to Figma

All Figma prototype variables (`trip/*`, `join/*`, `discover/*`, `wizard/*`, organizer lifecycle) live in
[`src/state/store.tsx`](src/state/store.tsx) and persist for the browser tab (sessionStorage).
Conditional navigation (e.g. *View trip → 06b if confirmed, else trip details*) is reproduced in `useRoutes()`.

| Figma frame | Route |
| --- | --- |
| Login | `/login` |
| 02 Sign up · 02a · 02b · 02c | `/signup`, `/signup/code-sent`, `/signup/verify`, `/signup/verified` |
| 03 Profile setup | `/profile-setup` |
| Home | `/home` |
| 05 Search results · 05a Empty | `/search`, `/search/empty` (any unknown destination) |
| Existing trip details (Quebec) · 06b Confirmed | `/trips/quebec-city` (variant follows join state) |
| M3 · Review your place (overlay) | "Join trip" on Quebec details |
| Trip joined · Quebec City | `/trips/quebec-city/joined` |
| 06c / 06d Trip details | `/trips/laurentians-day`, `/trips/mont-saint-hilaire` |
| 07 Companion profile | `/companion/amelie` |
| 09a–09e My trips | `/my-trips`, `/my-trips/interested`, `/my-trips/organizing`, `/my-trips/declined` |
| 10a–10e Create trip · 10f Published | `/create/destination` … `/create/review` → `/my-trips/organizing` |
| 11 Manage · 11a Edit · 09f Confirm · 09g Close | `/organizer/laurentians`, `/edit`, `/confirm`, `/close` |
| 12 Messages · 12b Laurentians chat | `/messages`, `/messages/laurentians` |
| 13 Notifications | `/notifications` |
| 14 Discover · 15a Full · 15b Waitlist | `/discover`, `/trips/full`, `/trips/full/waitlist` |
| 16 Polls · 17 Reviews | `/polls`, `/reviews` |

## Key flows to demo

1. **Join a trip** — Home → Find Trips → *A day in Old Quebec* → Join trip → tick consent → Confirm & join.
   My trips, Messages (chat unlocks) and Notifications all update.
2. **Save as interested** — on Quebec details → appears under *Interested · 2*; remove it from there.
3. **Waitlist** — Discover → Mont-Tremblant → Join waitlist → My trips shows *Waitlisted · You’re #2*; Leave waitlist reverts.
4. **Organizer lifecycle** — My trips → Organizing → Confirm trip → Close trip; status filters update.
5. **Create & publish** — Create a trip → edit costs / traveler count (share recalculates) → Publish.
6. **Discover radius** — 50 / 150 / 300 / 500 km chips filter trips by distance from McGill.
