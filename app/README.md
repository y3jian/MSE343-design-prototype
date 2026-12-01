# TravelBuddy — working prototype

A clickable, stateful React build of TravelBuddy (MSE 343 · Group 17), based on the Milestone 3 Figma prototype and
revised against the Milestone 2 cognitive walkthrough and conceptual model.

## Run it

```bash
cd app
npm install
npm run dev        # http://localhost:5173 — starts at the Login screen
```

Go to **`/reset`** at any time to clear all prototype state and start again from Login.

## How it's built

- **One data model** — [`src/data/trips.ts`](src/data/trips.ts) holds every trip and student. Search, Discover, trip
  details, My trips and Messages all read from it, so a card always opens the trip it shows.
- **Participation states** (M2 conceptual model) — [`src/state/store.tsx`](src/state/store.tsx) tracks Sophia's status
  per trip: *Interested → Confirmed / Waitlisted / Declined*. Group size, group estimate, tab counts and chat access are
  derived from it. Every change posts a notification.
- **Shared cost** — the organizer's Laurentians cabin weekend splits a fixed $450 total by the confirmed count
  ($112.50 with 4, $90 with 5).

| Screen | Route |
| --- | --- |
| Login · Sign up (3 steps) · Profile | `/login`, `/signup`, `/signup/code-sent`, `/signup/verify`, `/signup/verified`, `/profile-setup` |
| Home · Search results (incl. empty state) | `/home`, `/search?q=&date=&budget=&duration=&exp=` |
| Trip details (one template for every trip) · Joined | `/trips/:id`, `/trips/:id/joined` — ids: `quebec-city`, `laurentians-day`, `mont-saint-hilaire`, `mont-tremblant` (full) |
| Companion profile | `/people/:id` |
| Create a trip (5 steps) | `/create/destination` … `/create/review` |
| Discover | `/discover` |
| My trips | `/my-trips`, `/my-trips/interested`, `/my-trips/organizing`, `/my-trips/declined` |
| Organizer: manage · edit · confirm · close | `/organizer/laurentians`, `/edit`, `/confirm`, `/close` |
| Messages · Notifications | `/messages/:tripId`, `/notifications` |
| Polls · Reviews (coming soon) | `/polls`, `/reviews` |

## Flows to demo

1. **Find & join (Task 1/4)** — Home → search (budget prefilled from profile) → any trip → Join trip → tick the agreement
   → Confirm & join. My trips, the trip chat and Notifications update.
2. **Save vs. commit** — Save as interested holds no place; the chat stays locked until you join.
3. **Leave a trip (M2 #6)** — on a joined trip: "Can't make it? Leave this trip" → it moves to My trips · Declined; you can rejoin.
4. **Full trip & waitlist (Task 6)** — Mont-Tremblant → Join waitlist (#2) → Leave waitlist.
5. **Organizer (Task 5/6)** — My trips → Organizing → Manage trip: offer the open place to the waitlist (cost drops to $90),
   remind Emma, invite by McGill email or link, then Confirm → Close the trip.
6. **Create & publish (Task 2)** — Create a trip → costs recalculate per traveler → Publish → invite link; Confirm stays
   locked until the minimum is met.
7. **No dead ends** — search for "Gaspé": the empty state offers one-click filter removal and Create a trip.
