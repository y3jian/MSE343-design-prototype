import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { TRIPS, getTrip, perPerson, type Trip } from '../data/trips';

/**
 * Prototype state, modelled on the M2 conceptual model:
 *  - Participation links Sophia to a trip: Interested → Confirmed / Waitlisted (Declined = removed).
 *  - Shared cost is derived from the confirmed count, so joins / cancellations update it everywhere.
 *  - Every state change posts a notification (visibility of system status).
 */
export type Participation = 'interested' | 'confirmed' | 'waitlisted' | 'declined';
export type OrganizerState = 'pending' | 'confirmed' | 'closed';
export type OrganizerFilter = 'all' | OrganizerState;

export type NoticeKind =
  | 'cost-change'
  | 'verified'
  | 'joined'
  | 'left'
  | 'waitlisted'
  | 'saved'
  | 'published'
  | 'organizer-confirmed'
  | 'organizer-closed'
  | 'spot-accepted';

export interface Notice {
  id: string;
  kind: NoticeKind;
  tripId?: string;
  read: boolean;
  time: string;
}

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
  participation: Record<string, Participation>;
  radiusKm: 50 | 150 | 300 | 500;
  draft: TripDraft;
  travelers: number;
  published: boolean;
  organizerState: OrganizerState;
  filter: OrganizerFilter;
  /** Laurentians cabin weekend roster changes made by the organizer */
  julesOffered: boolean;
  reminded: string[];
  expanded: Record<string, boolean>;
  sent: Record<string, { text: string; time: string }[]>;
  notifications: Notice[];
}

const initialState: ProtoState = {
  participation: { 'mont-tremblant': 'interested' },
  radiusKm: 300,
  draft: initialDraft,
  travelers: 4,
  published: false,
  organizerState: 'pending',
  filter: 'all',
  julesOffered: false,
  reminded: [],
  expanded: {},
  sent: {},
  notifications: [
    { id: 'n-cost', kind: 'cost-change', tripId: 'laurentians-cabin', read: false, time: 'Today · 9:05' },
    { id: 'n-verified', kind: 'verified', read: true, time: '1 hour ago' },
  ],
};

const STORAGE_KEY = 'travelbuddy-prototype-state-v2';

interface Ctx {
  state: ProtoState;
  set: (patch: Partial<ProtoState> | ((s: ProtoState) => Partial<ProtoState>)) => void;
  toggle: (sectionId: string) => void;
  notify: (kind: NoticeKind, tripId?: string) => void;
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

function nowLabel() {
  const d = new Date();
  return `Just now · ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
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

  const notify = useCallback((kind: NoticeKind, tripId?: string) => {
    setState((s) => ({
      ...s,
      notifications: [{ id: `n-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, kind, tripId, read: false, time: nowLabel() }, ...s.notifications],
    }));
  }, []);

  const reset = useCallback(() => setState(initialState), []);

  const value = useMemo(() => ({ state, set, toggle, notify, reset }), [state, set, toggle, notify, reset]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>');
  return ctx;
}

/* ---------------- Trip participation ---------------- */

export interface TripView {
  trip: Trip;
  status: Participation | undefined;
  confirmed: number; // includes Sophia when confirmed
  spotsLeft: number;
  full: boolean;
  perPerson: number;
  groupTotal: number;
  waitlistPosition: number;
}

export function viewTrip(trip: Trip, status: Participation | undefined): TripView {
  const confirmed = trip.memberIds.length + (status === 'confirmed' ? 1 : 0);
  const spotsLeft = Math.max(0, trip.max - confirmed);
  const pp = perPerson(trip);
  return {
    trip,
    status,
    confirmed,
    spotsLeft,
    full: spotsLeft === 0 && status !== 'confirmed',
    perPerson: pp,
    groupTotal: pp * confirmed,
    waitlistPosition: trip.waitlistAhead + 1,
  };
}

export function useTrip(id: string | undefined): TripView | undefined {
  const { state } = useStore();
  const trip = getTrip(id);
  return trip ? viewTrip(trip, state.participation[trip.id]) : undefined;
}

export function useTrips(): TripView[] {
  const { state } = useStore();
  return TRIPS.map((t) => viewTrip(t, state.participation[t.id]));
}

/** All participation changes go through here so notifications stay in sync. */
export function useTripActions() {
  const { set, notify } = useStore();
  const setStatus = (id: string, status: Participation | undefined) =>
    set((s) => {
      const next = { ...s.participation };
      if (status) next[id] = status;
      else delete next[id];
      return { participation: next };
    });
  return {
    join: (id: string) => {
      setStatus(id, 'confirmed');
      notify('joined', id);
    },
    leave: (id: string) => {
      setStatus(id, 'declined');
      notify('left', id);
    },
    save: (id: string) => setStatus(id, 'interested'),
    unsave: (id: string) => setStatus(id, undefined),
    joinWaitlist: (id: string) => {
      setStatus(id, 'waitlisted');
      notify('waitlisted', id);
    },
    leaveWaitlist: (id: string) => setStatus(id, 'interested'),
  };
}

/* ---------------- Derived values ---------------- */

export const CABIN_TOTAL = 450;

export function useDerived() {
  const { state } = useStore();
  const { draft } = state;
  const groupTotal = draft.transport + draft.food + draft.activityCost;
  const travelers = Math.min(Math.max(state.travelers, draft.min), draft.max);
  const wizardPerPerson = Math.round(groupTotal / travelers);

  const statuses = Object.values(state.participation);
  const joinedCount = statuses.filter((s) => s === 'confirmed').length;
  const interestedCount = statuses.filter((s) => s === 'interested' || s === 'waitlisted').length;
  const organizerAttending = state.organizerState !== 'pending';

  const cabinConfirmed = 4 + (state.julesOffered ? 1 : 0);

  return {
    // My trips tab counts
    confirmedTabCount: joinedCount + (organizerAttending ? 1 : 0),
    interestedTabCount: interestedCount,
    organizingTabCount: 2,
    declinedTabCount: 1 + statuses.filter((s) => s === 'declined').length,
    unreadCount: state.notifications.filter((n) => !n.read).length,

    // Discover
    radiusLabel: `Within ${state.radiusKm} km of McGill`,

    // Create-trip wizard
    groupTotal,
    travelers,
    perPersonDisplay: `CAD $${wizardPerPerson} / person`,
    shareAt: (n: number) => Math.round(groupTotal / n),

    // Laurentians cabin weekend (organizer)
    cabinConfirmed,
    cabinPerPerson: CABIN_TOTAL / cabinConfirmed,
    statusLabel:
      state.organizerState === 'confirmed'
        ? 'Confirmed · Trip is going ahead'
        : state.organizerState === 'closed'
          ? 'Closed · No new participants'
          : 'Pending · Awaiting your confirmation',
    statusTone: (state.organizerState === 'confirmed' ? 'success' : state.organizerState === 'closed' ? 'neutral' : 'warn') as 'success' | 'neutral' | 'warn',
    showLaurentians: state.filter === 'all' || state.filter === state.organizerState,
    showOttawa: state.filter === 'all' || (state.published && state.filter === 'pending'),
  };
}

export const money = (n: number) => (Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`);
