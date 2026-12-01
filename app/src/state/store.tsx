import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

/**
 * Prototype state. Mirrors the variable collections in the Figma file:
 *  - "TravelBuddy prototype state"   (trip/*, discover/*, wizard/*)
 *  - "Organizer trip lifecycle"      (state, filter, show-*)
 *  - "M3 · Review and join a trip"   (join/*, details/*, success/*)
 * Derived Figma variables (labels, colours, is-* flags) are computed in `useDerived`.
 */
export type OrganizerState = 'pending' | 'confirmed' | 'closed';
export type OrganizerFilter = 'all' | OrganizerState;

export interface TripDraft {
  title: string;
  destination: string;
  departure: string;
  returnDate: string;
  experience: string;
  meetingPoint: string;
  activities: { time: string; title: string; note: string }[];
  transport: number;
  food: number;
  activityCost: number;
  min: number;
  max: number;
  deadline: string;
  waitlist: boolean;
}

export const initialDraft: TripDraft = {
  title: 'A day in Ottawa',
  destination: 'Ottawa, Ontario, Canada',
  departure: 'December 12, 2026',
  returnDate: 'December 12, 2026',
  experience: 'Culture & food',
  meetingPoint: 'McGill University · Roddick Gates',
  activities: [
    { time: '08:00', title: 'Meet at McGill', note: 'Carpool from Roddick Gates.' },
    { time: '10:30', title: 'Explore central Ottawa', note: 'Parliament Hill and a walk along the canal.' },
    { time: '13:00', title: 'Lunch at ByWard Market', note: 'CAD $30 per person included in the estimate.' },
    { time: '18:30', title: 'Head back to Montreal', note: 'Return to McGill by 9:00 p.m.' },
  ],
  transport: 160,
  food: 120,
  activityCost: 80,
  min: 3,
  max: 4,
  deadline: 'December 8, 2026 · 6:00 p.m.',
  waitlist: true,
};

export interface ProtoState {
  // wizard draft (10a–10e)
  draft: TripDraft;
  // trip/*
  waitlistJoined: boolean;
  published: boolean;
  quebecConfirmed: boolean;
  extra1Joined: boolean; // A day in the Laurentians
  extra2Joined: boolean; // Mont-Saint-Hilaire hike
  // discover/*
  radiusKm: 50 | 150 | 300 | 500;
  // wizard/*
  travelers: number;
  // organizer lifecycle
  organizerState: OrganizerState;
  filter: OrganizerFilter;
  // join/*
  consent: boolean;
  showConsentError: boolean;
  savedInterested: boolean;
  // details/* + success/* "Show more" toggles, keyed by section id
  expanded: Record<string, boolean>;
  // messages Sophia typed in the prototype, per trip chat
  sent: Record<string, { text: string; time: string }[]>;
  notificationsRead: boolean;
}

const initialState: ProtoState = {
  draft: initialDraft,
  waitlistJoined: false,
  published: false,
  quebecConfirmed: false,
  extra1Joined: false,
  extra2Joined: false,
  radiusKm: 300,
  travelers: 4,
  organizerState: 'pending',
  filter: 'all',
  consent: false,
  showConsentError: false,
  savedInterested: false,
  expanded: {},
  sent: {},
  notificationsRead: false,
};

const STORAGE_KEY = 'travelbuddy-prototype-state-v1';

interface Ctx {
  state: ProtoState;
  set: (patch: Partial<ProtoState> | ((s: ProtoState) => Partial<ProtoState>)) => void;
  toggle: (sectionId: string) => void;
  reset: () => void;
}

const StoreContext = createContext<Ctx | null>(null);

function load(): ProtoState {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (raw) return { ...initialState, ...JSON.parse(raw) };
  } catch {
    /* storage unavailable — fall back to defaults */
  }
  return initialState;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ProtoState>(load);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* ignore */
    }
  }, [state]);

  const set = useCallback<Ctx['set']>((patch) => {
    setState((s) => ({ ...s, ...(typeof patch === 'function' ? patch(s) : patch) }));
  }, []);

  const toggle = useCallback((id: string) => {
    setState((s) => ({ ...s, expanded: { ...s.expanded, [id]: !s.expanded[id] } }));
  }, []);

  const reset = useCallback(() => setState(initialState), []);

  const value = useMemo(() => ({ state, set, toggle, reset }), [state, set, toggle, reset]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>');
  return ctx;
}

/** Values Figma stored as separate variables but which are pure functions of state. */
export function useDerived() {
  const { state } = useStore();
  const { draft } = state;
  const groupTotal = draft.transport + draft.food + draft.activityCost;
  const travelers = Math.min(Math.max(state.travelers, draft.min), draft.max);
  const perPerson = Math.round(groupTotal / travelers);
  const confirmedCount = (state.quebecConfirmed ? 1 : 0) + (state.organizerState !== 'pending' ? 1 : 0);
  return {
    interestedTabLabel: `Interested · ${state.savedInterested ? 2 : 1}`,
    saveLabel: state.savedInterested ? 'Saved as interested' : 'Save as interested',
    confirmedTabLabel: `Confirmed · ${confirmedCount}`,
    radiusLabel: `Within ${state.radiusKm} km of McGill`,
    quebecVisible: state.radiusKm >= 255,
    tremblantVisible: state.radiusKm >= 110,
    perPersonDisplay: `CAD $${perPerson} / person`,
    perPerson,
    groupTotal,
    travelers,
    shareAt: (n: number) => Math.round(groupTotal / n),
    statusLabel:
      state.organizerState === 'confirmed'
        ? 'Confirmed · Trip is going ahead'
        : state.organizerState === 'closed'
          ? 'Closed · No new participants'
          : 'Pending · Awaiting your confirmation',
    statusTone: (state.organizerState === 'confirmed' ? 'success' : state.organizerState === 'closed' ? 'neutral' : 'warn') as
      | 'success'
      | 'neutral'
      | 'warn',
    // Organizer filter visibility (show-laurentians / show-draft / show-published-ottawa)
    showLaurentians: state.filter === 'all' || state.filter === state.organizerState,
    showDraft: state.filter === 'all' && !state.published,
    showPublishedOttawa: state.filter === 'all' || state.filter === 'pending',
  };
}

/** Paths for screens whose destination depends on prototype state (Figma CONDITIONAL actions). */
export function useRoutes() {
  const { state } = useStore();
  return {
    quebecDetails: state.quebecConfirmed ? '/trips/quebec-city/confirmed' : '/trips/quebec-city',
    interested: '/my-trips/interested',
    organizing: '/my-trips/organizing',
  };
}
