import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { AppNav } from '../components/AppNav';
import { useToast } from '../components/Toast';
import { StatusTag, TripMedia } from '../components/TripCard';
import { Button, PageHeading, TextLink } from '../components/ui';
import { PEOPLE, tripPhoto } from '../data/trips';
import { longDate, money, useDerived, useStore, useTripActions, useTrips, type OrganizerFilter, type TripView } from '../state/store';
import './MyTrips.css';

type Tab = 'confirmed' | 'interested' | 'organizing' | 'declined';

const TAB_INFO: Record<Tab, { title: string; lead: string }> = {
  confirmed: { title: 'My trips', lead: 'Trips you’re going on — as a participant or as the organizer.' },
  interested: { title: 'My trips', lead: 'Trips you saved or are waitlisted for. Saving never holds a place — only confirming does.' },
  organizing: { title: 'Trips you organize', lead: 'Every trip you lead stays here: pending, confirmed, closed or still a draft.' },
  declined: { title: 'My trips', lead: 'Invitations you declined and trips you left. You’re not in their capacity or cost split.' },
};

/* Figma "My trips tabs": four equal tiles, active = ink */
function MyTripsTabs({ active }: { active: Tab }) {
  const d = useDerived();
  const tabs: { id: Tab; label: string; n: number; to: string }[] = [
    { id: 'confirmed', label: 'Confirmed', n: d.confirmedTabCount, to: '/my-trips' },
    { id: 'interested', label: 'Interested', n: d.interestedTabCount, to: '/my-trips/interested' },
    { id: 'organizing', label: 'Organizing', n: d.organizingTabCount, to: '/my-trips/organizing' },
    { id: 'declined', label: 'Declined', n: d.declinedTabCount, to: '/my-trips/declined' },
  ];
  return (
    <nav className="mt-tabs" aria-label="My trips">
      {tabs.map((t) => (
        <Link key={t.id} to={t.to} className={`mt-tab${active === t.id ? ' active' : ''}`} aria-current={active === t.id ? 'page' : undefined}>
          {t.label} <span className="mt-count">{t.n}</span>
        </Link>
      ))}
    </nav>
  );
}

function Shell({ tab, children }: { tab: Tab; children: ReactNode }) {
  const info = TAB_INFO[tab];
  return (
    <div className="page">
      <AppNav active="My trips" />
      <PageHeading eyebrow={`My trips / ${tab[0].toUpperCase() + tab.slice(1)}`} title={info.title} lead={info.lead} />
      <div className="stack gap-24">
        <MyTripsTabs active={tab} />
        {children}
      </div>
    </div>
  );
}

function TripCardShell({ children, gap = 16, media }: { children: ReactNode; gap?: number; media?: { image?: string; tone: string; label: string } }) {
  if (!media)
    return (
      <section className="card" style={{ padding: 28, gap }}>
        {children}
      </section>
    );
  return (
    <section className="card mt-media-card">
      <TripMedia image={media.image} tone={media.tone} label={media.label} className="mt-media" />
      <div className="stack" style={{ padding: 28, gap, flex: 1, minWidth: 0 }}>
        {children}
      </div>
    </section>
  );
}

function Pill({ tone = 'neutral', children, grow }: { tone?: 'neutral' | 'warn' | 'success' | 'info'; children: ReactNode; grow?: boolean }) {
  return <p className={`mt-pill ${tone}${grow ? ' grow' : ''}`}>{children}</p>;
}

function Empty({ title, body, children }: { title: string; body: string; children?: ReactNode }) {
  return (
    <TripCardShell>
      <p className="bold" style={{ fontSize: 24, lineHeight: 1.4 }}>
        {title}
      </p>
      <p className="lead">{body}</p>
      {children && <div className="row gap-12 wrap">{children}</div>}
    </TripCardShell>
  );
}

/** Participant trip card used by the Confirmed / Interested / Declined tabs. */
function ParticipantCard({ view, actions }: { view: TripView; actions: ReactNode }) {
  const { trip, status, confirmed, perPerson, full } = view;
  return (
    <TripCardShell media={{ image: trip.image, tone: trip.tone, label: trip.destination.split(',')[0] }}>
      <div className="row between gap-12 wrap">
        <StatusTag status={status} full={full} />
        <span className="muted bold" style={{ fontSize: 14 }}>
          Organized by {PEOPLE[trip.organizerId].name}
        </span>
      </div>
      <Link to={`/trips/${trip.id}`} className="mt-title">
        {trip.title}
      </Link>
      <p className="lead">
        {trip.dateLabel} · Meet {trip.meet.place}, {trip.meet.time}
      </p>
      <p className="bold" style={{ fontSize: 20, lineHeight: 1.4 }}>
        CAD {money(perPerson)} your share · {confirmed} of {trip.max} going
        {status === 'waitlisted' && ` · You’re #${view.waitlistPosition} on the waitlist`}
      </p>
      <div className="row gap-12 wrap items-center">{actions}</div>
    </TripCardShell>
  );
}

/* ---------- Laurentians cabin weekend organizer card ---------- */
function CabinOrganizerCard() {
  const { state } = useStore();
  const { statusLabel, statusTone, cabinConfirmed, cabinPerPerson, cabinIncreaseResolved, cabinAcceptances } = useDerived();
  const waiting = cabinAcceptances.filter((a) => !a.accepted).length;
  const s = state.organizerState;
  return (
    <TripCardShell gap={18} media={{ image: tripPhoto('laurentians-cabin'), tone: 'linear-gradient(135deg, #2f4a3a, #6a8f5e)', label: 'Laurentians' }}>
      <div className="row items-start gap-16 wrap">
        <Pill>You’re the organizer</Pill>
        <Pill tone={statusTone}>{statusLabel}</Pill>
      </div>
      <Link to="/organizer/laurentians" className="mt-title">
        Laurentians cabin weekend
      </Link>
      <p className="lead">
        December 5–6, 2026 · {cabinConfirmed} / 5 participants confirmed · Minimum 3
      </p>
      <p className="bold" style={{ fontSize: 22, lineHeight: 1.4 }}>
        CAD {money(cabinPerPerson)} / person · CAD $450 total
      </p>
      {s === 'pending' && (
        <div className={`mt-callout ${cabinIncreaseResolved ? 'success' : 'warn'}`}>
          <p className="bold" style={{ fontSize: 18, color: 'var(--success-text)' }}>
            {cabinIncreaseResolved ? 'Ready to finalize · Minimum group size reached' : `Lucas left · ${waiting} still to accept the new $112.50 share`}
          </p>
          <p style={{ fontSize: 16 }}>
            {cabinIncreaseResolved
              ? `${cabinConfirmed} people are going. The trip stays Pending until you finalize it.`
              : 'You can finalize once everyone accepts — or offer the open place to Jules to keep everyone at $90.'}
          </p>
        </div>
      )}
      {s === 'confirmed' && (
        <div className="mt-callout success">
          <p style={{ fontSize: 16 }}>You finalized this trip. It also appears under Confirmed with your organizer role.</p>
        </div>
      )}
      {s === 'closed' && (
        <div className="mt-callout neutral">
          <p style={{ fontSize: 16 }}>Closed to new joins · Your participants, trip chat and agreed plan remain active.</p>
        </div>
      )}
      <div className="row gap-12 wrap">
        {s === 'pending' && cabinIncreaseResolved && <Button to="/organizer/laurentians/confirm">Finalize trip</Button>}
        <Button variant={s === 'pending' && cabinIncreaseResolved ? 'secondary' : 'primary'} to="/organizer/laurentians">
          {s === 'pending' && !cabinIncreaseResolved ? 'Resolve cost change' : 'Manage trip'}
        </Button>
        <Button variant="secondary" to="/messages/laurentians-cabin">
          Open trip chat
        </Button>
      </div>
    </TripCardShell>
  );
}

/* ---------------- 09a Confirmed ---------------- */
export function MyTripsConfirmed() {
  const { state } = useStore();
  const joined = useTrips().filter((v) => v.status === 'confirmed');
  return (
    <Shell tab="confirmed">
      <h2 className="h3">Trips you joined</h2>
      {joined.length ? (
        joined.map((v) => (
          <ParticipantCard
            key={v.trip.id}
            view={v}
            actions={
              <>
                <Button to={`/messages/${v.trip.id}`}>Open trip chat</Button>
                <Button variant="secondary" to={`/trips/${v.trip.id}`}>
                  View details
                </Button>
              </>
            }
          />
        ))
      ) : (
        <Empty title="No joined trips yet" body="When you confirm a place on a trip it appears here, with its chat and plan. Saved trips live under Interested.">
          <Button to="/home">Find trips</Button>
          <Button variant="secondary" to="/discover">
            Browse Discover
          </Button>
        </Empty>
      )}

      <h2 className="h3">Trips you organize</h2>
      {state.organizerState === 'pending' ? (
        <Empty title="No confirmed trips you organize yet" body="Laurentians cabin weekend is ready for you to confirm. Drafts and pending trips live in Organizing.">
          <Button variant="secondary" to="/my-trips/organizing">
            Go to Organizing
          </Button>
        </Empty>
      ) : (
        <CabinOrganizerCard />
      )}
    </Shell>
  );
}

/* ---------------- 09b Interested / 09e Waitlisted ---------------- */
export function MyTripsInterested() {
  const actions = useTripActions();
  const toast = useToast();
  const saved = useTrips().filter((v) => v.status === 'interested' || v.status === 'waitlisted');
  return (
    <Shell tab="interested">
      {saved.length ? (
        saved.map((v) => (
          <ParticipantCard
            key={v.trip.id}
            view={v}
            actions={
              v.status === 'waitlisted' ? (
                <>
                  <Button variant="secondary" to={`/trips/${v.trip.id}`}>
                    View trip
                  </Button>
                  <TextLink
                    onClick={() => {
                      actions.leaveWaitlist(v.trip.id);
                      toast('You left the waitlist');
                    }}
                  >
                    Leave waitlist
                  </TextLink>
                </>
              ) : (
                <>
                  <Button to={`/trips/${v.trip.id}`}>{v.full ? 'View & join waitlist' : 'Review & join'}</Button>
                  <TextLink
                    onClick={() => {
                      actions.unsave(v.trip.id);
                      toast(`Removed ${v.trip.title} from Interested`, { label: 'Undo', onClick: () => actions.restore(v.trip.id, 'interested') });
                    }}
                  >
                    Remove from Interested
                  </TextLink>
                </>
              )
            }
          />
        ))
      ) : (
        <Empty title="Nothing saved yet" body="Use “Save as interested” on any trip to keep it here without holding a place.">
          <Button to="/home">Find trips</Button>
        </Empty>
      )}
    </Shell>
  );
}

/* ---------------- 09c Organizing / 10f Published ---------------- */
const FILTERS: { id: OrganizerFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'confirmed', label: 'Finalized' },
  { id: 'closed', label: 'Closed' },
];

export function MyTripsOrganizing() {
  const { state, set } = useStore();
  const { perPersonDisplay, showLaurentians, showOttawa } = useDerived();
  const toast = useToast();
  const published = state.published;
  const empty = !showLaurentians && !showOttawa;
  const draft = state.draft;

  return (
    <Shell tab="organizing">
      {published && (
        <div className="banner success" role="status">
          <p className="bold grow">{draft.title} is published · Verified McGill students can now find and join it.</p>
          <Button
            variant="secondary"
            onClick={() => {
              navigator.clipboard?.writeText('https://travelbuddy.app/t/ottawa-dec12').catch(() => {});
              toast('Invite link copied');
            }}
          >
            Copy invite link
          </Button>
        </div>
      )}
      <p className="mt-context">Your role: organizer. Participants confirming their place does not confirm the trip — you decide when it goes ahead.</p>
      <div className="row gap-16 between wrap">
        <div className="mt-filters" role="tablist" aria-label="Filter by status">
          {FILTERS.map((f) => (
            <button key={f.id} type="button" role="tab" aria-selected={state.filter === f.id} className={`mt-filter${state.filter === f.id ? ' active' : ''}`} onClick={() => set({ filter: f.id })}>
              {f.label}
            </button>
          ))}
        </div>
        <Button variant="secondary" to="/create/destination">
          + Create a trip
        </Button>
      </div>

      {showLaurentians && <CabinOrganizerCard />}

      {showOttawa &&
        (published ? (
          <TripCardShell media={{ image: tripPhoto('ottawa'), tone: 'linear-gradient(135deg, #4a2f3a, #a05a6a)', label: 'Ottawa' }}>
            <div className="row gap-16 wrap">
              <Pill>You’re the organizer</Pill>
              <Pill tone="warn">Pending · Waiting for participants</Pill>
            </div>
            <p className="mt-title">{draft.title}</p>
            <p className="lead">
              {longDate(draft.departure)} · Minimum {draft.min} · Maximum {draft.max}
            </p>
            <div className="stack gap-8">
              <p className="bold" style={{ fontSize: 17 }}>
                1 of {draft.min} needed confirmed
              </p>
              <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={draft.min} aria-valuenow={1}>
                <span style={{ width: `${100 / draft.min}%` }} />
              </div>
            </div>
            <p className="bold" style={{ fontSize: 20 }}>
              {perPersonDisplay} · estimated share
            </p>
            <div className="row gap-12 wrap items-center">
              <button type="button" className="btn btn-primary" disabled aria-describedby="ottawa-lock">
                Finalize trip
              </button>
              <p id="ottawa-lock" className="caption">
                Unlocks when {draft.min} people are going ({draft.min - 1} more needed).
              </p>
            </div>
          </TripCardShell>
        ) : (
          <TripCardShell media={{ image: tripPhoto('ottawa'), tone: 'linear-gradient(135deg, #4a2f3a, #a05a6a)', label: 'Ottawa' }}>
            <Pill>
              <span className="muted">Draft · Not published yet</span>
            </Pill>
            <p className="mt-title">{draft.title}</p>
            <p className="lead">
              {longDate(draft.departure)} · Minimum {draft.min} · Maximum {draft.max}
            </p>
            <p className="muted" style={{ fontSize: 17 }}>
              Finish the plan and publish before collecting participant confirmations.
            </p>
            <p className="bold" style={{ fontSize: 20 }}>
              {perPersonDisplay} · estimated share
            </p>
            <div>
              <Button to="/create/review">Continue planning</Button>
            </div>
          </TripCardShell>
        ))}

      {empty && (
        <Empty title="No trips with this status yet" body="Confirm a ready trip to move it into Confirmed. Close a confirmed trip to stop new joins. Drafts appear under All.">
          <Button variant="secondary" onClick={() => set({ filter: 'all' })}>
            Show all
          </Button>
        </Empty>
      )}
    </Shell>
  );
}

/* ---------------- 09d Declined ---------------- */
export function MyTripsDeclined() {
  const left = useTrips().filter((v) => v.status === 'declined');
  return (
    <Shell tab="declined">
      {left.map((v) => (
        <ParticipantCard
          key={v.trip.id}
          view={v}
          actions={
            <Button variant="secondary" to={`/trips/${v.trip.id}`}>
              {v.full ? 'View trip' : 'View trip · rejoin'}
            </Button>
          }
        />
      ))}
      <TripCardShell>
        <div>
          <Pill>
            <span className="muted">Declined invitation · No place held</span>
          </Pill>
        </div>
        <p className="mt-title">Ottawa day trip</p>
        <p className="lead">November 7, 2026 · Invited by Chloé Gagnon</p>
        <p style={{ fontSize: 17, lineHeight: 1.4 }}>You declined this invitation, so you’re not included in the group’s capacity or cost split.</p>
      </TripCardShell>
      <div className="row gap-12 wrap items-center">
        <p className="bold" style={{ fontSize: 18 }}>
          Find your next adventure instead.
        </p>
        <Button to="/discover">Discover trips</Button>
      </div>
    </Shell>
  );
}
