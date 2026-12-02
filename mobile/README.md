# TravelBuddy — phone app (Expo)

A native React Native port of the web prototype in `../app`, built to demo on a real phone with **Expo Go**.
Same data, cost rules and flows as the web version; screens are rebuilt for mobile (bottom tab bar, native
back-swipe, bottom sheets for dialogs, swipeable photo posts, haptics).

## Run it on your phone

1. Install **Expo Go** on the phone (App Store / Google Play).
2. On your laptop:
   ```bash
   cd mobile
   npm install        # first time only
   npx expo start
   ```
3. Scan the QR code in the terminal — iPhone: with the Camera app; Android: from inside Expo Go.

The phone and laptop must be on the same Wi-Fi. On campus or guest Wi-Fi that blocks device-to-device traffic, use
`npx expo start --tunnel` instead (works over any network).

## Demo tips

- The app opens on **Login**; tap Login to enter (or *Sign up* to walk the onboarding flow).
- State lives in memory while the app is open. To start a fresh session between testers: Home → avatar (top right) →
  **Reset demo**. Shaking the phone opens the Expo dev menu, where *Reload* also resets everything.

## Map from the web prototype

| Web route | App screen |
| --- | --- |
| `/login`, `/signup/*`, `/profile-setup` | `src/app/login.tsx`, `src/app/signup/*`, `src/app/profile.tsx` |
| `/home`, `/discover`, `/my-trips/*`, `/messages`, `/notifications` | tabs in `src/app/(tabs)/` (My trips sub-tabs are a segmented control) |
| `/search` | `src/app/search.tsx` |
| `/trips/:id`, `/trips/:id/joined`, `/people/:id` | `src/app/trip/[id]/`, `src/app/person/[id].tsx` |
| `/messages/:id` | `src/app/chat/[id].tsx` |
| `/create/:step` | `src/app/create/[step].tsx` (one screen, five steps) |
| `/organizer/laurentians/*` | `src/app/organizer/*` |
| `/polls`, `/reviews` | `src/app/polls.tsx`, `src/app/reviews.tsx` |

Shared logic: `src/data/` (trips, people, posts — copied from the web app) and `src/state/store.tsx` (same
participation and cost-split rules). Design tokens are in `src/theme.ts`.

## Checks

```bash
npx tsc --noEmit
npx expo-doctor
```
