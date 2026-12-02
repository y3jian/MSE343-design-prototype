import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { TRIPS, getTrip, groupTotal, ME, type Trip } from '../data/trips';
import type { Post, PostComment } from '../data/posts';

/**
 * Prototype state, modelled on the M2 conceptual model (same rules as the web prototype):
 *  - Participation links Sophia to a trip: Interested → Confirmed / Waitlisted (Declined = removed).
 *  - Shared cost is derived from the confirmed count, so joins / cancellations update it everywhere.
 *  - Every state change posts a notification (visibility of system status).
 * State lives in memory for the app session; "Reset demo" on the profile screen restores it.
 */
export type Participation = 'interested' | 'confirmed' | 'waitlisted' | 'declined';
export type OrganizerState = 'pending' | 'confirmed' | 'closed';
export type OrganizerFilter = 'all' | OrganizerState;

export type NoticeKind = 'cost-change' | 'verified' | 'joined' | 'left' | 'waitlisted' | 'saved' | 'published' | 'organizer-confirmed' | 'organizer-closed' | 'spot-accepted' | 'share-accepted';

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
  departure: string; // ISO yyyy-mm-dd
  returnDate: string; // ISO yyyy-mm-dd
  experiences: string[];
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
  departure: '2026-12-12',
  returnDate: '2026-12-12',
  experiences: ['Culture', 'Food'],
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

export interface FeedState {
  liked: string[];
  saved: string[];
  comments: Record<string, PostComment[]>;
  mine: Post[];
}

export interface ProtoState {
  participation: Record<string, Participation>;
  draft: TripDraft;
  travelers: number;
  published: boolean;
  organizerState: OrganizerState;
  filter: OrganizerFilter;
  /** Laurentians cabin weekend roster changes made by the organizer */
  julesOffered: boolean;
  reminded: string[];
  /** Who has accepted the higher $112.50 share after Lucas left (cost increases need consent). */
  accepted: Record<string, boolean>;
  expanded: Record<string, boolean>;
  sent: Record<string, { text: string; time: string }[]>;
  notifications: Notice[];
  feed: FeedState;
}

const initialState: ProtoState = {
  participation: { 'mont-tremblant': 'interested' },
  draft: initialDraft,
  travelers: 4,
  published: false,
  organizerState: 'pending',
  filter: 'all',
  julesOffered: false,
  reminded: [],
  accepted: { noah: true, mei: true, amelie: false },
  expanded: {},
  sent: {},
  notifications: [
    { id: 'n-cost', kind: 'cost-change', tripId: 'laurentians-cabin', read: false, time: 'Today · 9:05' },
    { id: 'n-verified', kind: 'verified', read: true, time: '1 hour ago' },
  ],
  feed: { liked: [], saved: [], comments: {}, mine: [] },
};

interface Ctx {
  state: ProtoState;
  set: (patch: Partial<ProtoState> | ((s: ProtoState) => Partial<ProtoState>)) => void;
  toggle: (sectionId: string) => void;
  notify: (kind: NoticeKind, tripId?: string) => void;
  reset: () => void;
}

const StoreContext = createContext<Ctx | null>(null);

export const clockLabel = () => {
  const d = new Date();
  return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
};

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ProtoState>(initialState);

  const set = useCallback<Ctx['set']>((patch) => {
    setState((s) => ({ ...s, ...(typeof patch === 'function' ? patch(s) : patch) }));
  }, []);

  const toggle = useCallback((id: string) => {
    setState((s) => ({ ...s, expanded: { ...s.expanded, [id]: !s.expanded[id] } }));
  }, []);

  const notify = useCallback((kind: NoticeKind, tripId?: string) => {
    setState((s) => ({
      ...s,
      notifications: [{ id: `n-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, kind, tripId, read: false, time: `Just now · ${clockLabel()}` }, ...s.notifications],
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
  /** Fixed group budget (sum of cost lines). */
  groupTotal: number;
  /** How many people the total is split between for Sophia: today's group if she's going, or the group plus her if she joins. */
  splitBy: number;
  /** Sophia's share: groupTotal ÷ splitBy. Used for every price shown to her. */
  perPerson: number;
  /** Current share for people already going (groupTotal ÷ confirmed). */
  currentShare: number;
  /** Lowest possible share, when every place is filled. */
  shareAtMax: number;
  waitlistPosition: number;
}

/** One cost rule everywhere (M2 conceptual model): a fixed group total split by the people going. */
export function viewTrip(trip: Trip, status: Participation | undefined): TripView {
  const going = status === 'confirmed';
  const confirmed = trip.memberIds.length + (going ? 1 : 0);
  const spotsLeft = Math.max(0, trip.max - confirmed);
  const total = groupTotal(trip);
  const splitBy = Math.min(trip.max, going ? confirmed : confirmed + 1);
  return {
    trip,
    status,
    confirmed,
    spotsLeft,
    full: spotsLeft === 0 && !going,
    groupTotal: total,
    splitBy,
    perPerson: total / splitBy,
    currentShare: total / confirmed,
    shareAtMax: total / trip.max,
    waitlistPosition: trip.waitlistAhead + 1,
  };
}

/** Sophia's share of one cost line. */
export const lineShare = (lineTotal: number, v: TripView) => lineTotal / v.splitBy;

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
    /** Silent restore used by Undo — no notification. */
    restore: (id: string, status: Participation | undefined) => setStatus(id, status),
  };
}

/* ---------------- Discover feed ---------------- */

export function useFeed() {
  const { state, set } = useStore();
  const feed = state.feed;
  const patch = (fn: (f: FeedState) => Partial<FeedState>) => set((s) => ({ feed: { ...s.feed, ...fn(s.feed) } }));
  const toggle = (key: 'liked' | 'saved', id: string) => patch((f) => ({ [key]: f[key].includes(id) ? f[key].filter((x) => x !== id) : [...f[key], id] }));
  return {
    state: feed,
    toggleLike: (id: string) => toggle('liked', id),
    like: (id: string) => patch((f) => (f.liked.includes(id) ? {} : { liked: [...f.liked, id] })),
    toggleSave: (id: string) => toggle('saved', id),
    addComment: (id: string, text: string) => patch((f) => ({ comments: { ...f.comments, [id]: [...(f.comments[id] ?? []), { id: `me-${Date.now()}`, author: ME.id, text, ago: 'now' }] } })),
    addPost: (post: Post) => patch((f) => ({ mine: [post, ...f.mine] })),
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
  const cabinAcceptances = ['noah', 'mei', 'amelie'].map((id) => ({ id, accepted: !!state.accepted[id] }));
  // A share increase is resolved when everyone accepted it, or when filling the place brought the share back down.
  const cabinIncreaseResolved = state.julesOffered || cabinAcceptances.every((a) => a.accepted);

  return {
    // My trips tab counts
    confirmedTabCount: joinedCount + (organizerAttending ? 1 : 0),
    interestedTabCount: interestedCount,
    organizingTabCount: 2,
    declinedTabCount: 1 + statuses.filter((s) => s === 'declined').length,
    unreadCount: state.notifications.filter((n) => !n.read).length,

    // Create-trip wizard
    groupTotal,
    travelers,
    perPersonDisplay: `CAD $${wizardPerPerson} / person`,
    shareAt: (n: number) => Math.round(groupTotal / n),

    // Laurentians cabin weekend (organizer)
    cabinConfirmed,
    cabinPerPerson: CABIN_TOTAL / cabinConfirmed,
    cabinAcceptances,
    cabinIncreaseResolved,
    statusLabel:
      state.organizerState === 'confirmed' ? 'Finalized · Trip is going ahead' : state.organizerState === 'closed' ? 'Closed · No new participants' : 'Pending · Waiting for you to finalize',
    statusTone: (state.organizerState === 'confirmed' ? 'success' : state.organizerState === 'closed' ? 'neutral' : 'warn') as 'success' | 'neutral' | 'warn',
    showLaurentians: state.filter === 'all' || state.filter === state.organizerState,
    showOttawa: state.filter === 'all' || (state.published && state.filter === 'pending'),
  };
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const parseIso = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12);
};
const toIso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** "2026-12-12" → "December 12, 2026" (empty string stays empty). */
export const longDate = (iso: string) => {
  if (!iso) return '';
  const d = parseIso(iso);
  return `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
};
/** "2026-11-14" → "Nov 14" */
export const shortDate = (iso: string) => {
  const d = parseIso(iso);
  return `${MONTHS[d.getMonth()].slice(0, 3)} ${d.getDate()}`;
};
/** Shift an ISO date by n days. */
export const addDays = (iso: string, n: number) => {
  const d = parseIso(iso);
  d.setDate(d.getDate() + n);
  return toIso(d);
};
/** Inclusive day count between two ISO dates (1 for a day trip), or 0 if invalid. */
export const tripDays = (from: string, to: string) => {
  if (!from || !to) return 0;
  const d = Math.round((parseIso(to).getTime() - parseIso(from).getTime()) / 86400000) + 1;
  return d > 0 ? d : 0;
};

export const money = (n: number) => (Math.abs(n - Math.round(n)) < 0.005 ? `$${Math.round(n)}` : `$${n.toFixed(2)}`);
