import type { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AppNav } from '../components/AppNav';
import { Button, PageHeading, TextLink } from '../components/ui';
import { useDerived, useRoutes, useStore, type OrganizerFilter } from '../state/store';
import './MyTrips.css';

type Tab = 'confirmed' | 'interested' | 'organizing' | 'declined';

/* Figma "My trips tabs": four equal tiles, active = ink */
function MyTripsTabs({ active }: { active: Tab }) {
  const { confirmedTabLabel, interestedTabLabel } = useDerived();
  const tabs: { id: Tab; label: string; to: string }[] = [
    { id: 'confirmed', label: confirmedTabLabel, to: '/my-trips' },
    { id: 'interested', label: interestedTabLabel, to: '/my-trips/interested' },
    { id: 'organizing', label: 'Organizing · 2', to: '/my-trips/organizing' },
    { id: 'declined', label: 'Declined · 1', to: '/my-trips/declined' },
  ];
  return (
    <nav className="mt-tabs" aria-label="My trips">
      {tabs.map((t) => (
        <Link key={t.id} to={t.to} className={`mt-tab${active === t.id ? ' active' : ''}`} aria-current={active === t.id ? 'page' : undefined}>
          {t.label}
        </Link>
      ))}
    </nav>
  );
}

function TripCard({ children, gap = 18 }: { children: ReactNode; gap?: number }) {
  return (
    <section className="card" style={{ padding: 28, gap }}>
      {children}
    </section>
  );
}

function Pill({ tone = 'neutral', children, grow }: { tone?: 'neutral' | 'warn' | 'success' | 'ink'; children: ReactNode; grow?: boolean }) {
  return <p className={`mt-pill ${tone}${grow ? ' grow' : ''}`}>{children}</p>;
}

/* ---------- Laurentians organizer card (shared by Confirmed + Organizing tabs) ---------- */
function LaurentiansOrganizerCard() {
  const { state } = useStore();
  const { statusLabel, statusTone } = useDerived();
  const s = state.organizerState;
  return (
    <TripCard>
      <div className="row items-start gap-16 responsive-row">
        <Pill grow>You’re the organizer</Pill>
        <Pill grow tone={statusTone}>
          {statusLabel}
        </Pill>
      </div>
      <p className="bold" style={{ fontSize: 30, lineHeight: 1.4 }}>
        Laurentians cabin weekend
      </p>
      <p className="muted" style={{ fontSize: 19, lineHeight: 1.4 }}>
        December 5–6, 2026 · 4 / 5 participants confirmed · Minimum 3
      </p>
      <p className="bold" style={{ fontSize: 24, lineHeight: 1.4 }}>
        CAD $112.50 / person · CAD $450 total
      </p>
      {s === 'pending' && (
        <div className="mt-callout success">
          <p className="bold" style={{ fontSize: 19, color: 'var(--success-text)' }}>
            Ready to confirm · Minimum group size reached
          </p>
          <p style={{ fontSize: 17 }}>4 people confirmed their place. The trip is still Pending until you select Confirm trip.</p>
        </div>
      )}
      {s === 'confirmed' && (
        <div className="mt-callout success">
          <p style={{ fontSize: 17 }}>You confirmed this trip. It now also appears in Confirmed with your organizer role.</p>
        </div>
      )}
      {s === 'closed' && (
        <div className="mt-callout neutral">
          <p style={{ fontSize: 17 }}>Closed to new joins · Your current participants, trip chat and agreed plan remain active.</p>
        </div>
      )}
      <div className="row gap-16 wrap">
        {s === 'pending' && <Button to="/organizer/laurentians/confirm">Confirm trip</Button>}
        {s === 'confirmed' && <Button to="/organizer/laurentians/close">Close trip</Button>}
        <Button to="/organizer/laurentians">Manage trip</Button>
        <Button to="/messages/laurentians">Open trip chat</Button>
      </div>
    </TripCard>
  );
}

/* ---------------- 09a My trips · Confirmed (4002:618) ---------------- */
export function MyTripsConfirmed() {
  const { state, set } = useStore();
  const navigate = useNavigate();
  const routes = useRoutes();

  return (
    <div className="page">
      <AppNav active="My trips" />
      <h1 className="h1">My trips</h1>
      <div className="stack gap-24">
        <MyTripsTabs active="confirmed" />

        <h2 className="h3" style={{ lineHeight: 1.4 }}>
          Trips you joined
        </h2>
        {state.quebecConfirmed ? (
          <TripCard>
            <div>
              <Pill tone="success">Confirmed · Participant</Pill>
            </div>
            <p className="bold" style={{ fontSize: 30, lineHeight: 1.4 }}>
              A day in Old Quebec
            </p>
            <p className="muted" style={{ fontSize: 19, lineHeight: 1.4 }}>
              Nov 14 · 8 a.m.–9 p.m. · McGill
            </p>
            <p className="bold" style={{ fontSize: 24, lineHeight: 1.4 }}>
              CAD $90 / person · 4 / 5 confirmed
            </p>
            <p className="muted" style={{ fontSize: 17 }}>
              Organized by Amélie Roy · 1 place left
            </p>
            <div className="row gap-16 wrap">
              <Button to="/messages">Open trip chat</Button>
              <Button to={routes.quebecDetails}>View details</Button>
            </div>
            <TextLink to="/reviews">Reviews · Coming soon</TextLink>
          </TripCard>
        ) : (
          <TripCard gap={16}>
            <p className="bold" style={{ fontSize: 24, lineHeight: 1.45 }}>
              No joined trips yet
            </p>
            <p style={{ fontSize: 16, lineHeight: 1.45 }}>Your confirmed trips will appear here.</p>
            <Button className="btn-plan" to="/trips/quebec-city">
              Review Quebec City trip
            </Button>
          </TripCard>
        )}

        <h2 className="h3" style={{ lineHeight: 1.4 }}>
          Trips you organize
        </h2>
        {state.organizerState === 'pending' ? (
          <TripCard>
            <p className="bold" style={{ fontSize: 23, lineHeight: 1.4 }}>
              No confirmed trips yet
            </p>
            <p className="lead">Manage drafts and pending trips in Organizing.</p>
            <div>
              <Button
                onClick={() => {
                  set({ filter: 'all' });
                  navigate('/my-trips/organizing');
                }}
              >
                Organizing
              </Button>
            </div>
          </TripCard>
        ) : (
          <LaurentiansOrganizerCard />
        )}
      </div>
    </div>
  );
}

/* ---------------- 09b Interested (4002:642) / 09e Waitlisted (4002:1838) ---------------- */
export function MyTripsInterested() {
  const { state, set } = useStore();
  const navigate = useNavigate();
  const waitlisted = state.waitlistJoined;

  return (
    <div className="page">
      <AppNav active="My trips" />
      <h1 className="h1">My trips</h1>
      <div className="stack gap-24">
        <MyTripsTabs active="interested" />

        {state.savedInterested && (
          <TripCard>
            <div>
              <Pill tone="warn">Saved · No place reserved</Pill>
            </div>
            <p className="bold" style={{ fontSize: 28, lineHeight: 1.4 }}>
              A day in Old Quebec
            </p>
            <p className="lead">Nov 14 · 8 a.m.–9 p.m. · McGill</p>
            <p className="bold" style={{ fontSize: 20, lineHeight: 1.4 }}>
              CAD $90 / person · 3 of 5 confirmed
            </p>
            <p style={{ fontSize: 16 }}>Saving is not joining. Review the plan and confirm when you’re ready.</p>
            <div className="row gap-16 wrap">
              <Button to="/trips/quebec-city">Review trip &amp; join</Button>
              <Button variant="neutral" onClick={() => set({ savedInterested: false })}>
                Remove from interested
              </Button>
            </div>
          </TripCard>
        )}

        <TripCard>
          <Pill tone="warn">{waitlisted ? 'Waitlisted · You’re #2' : 'Interested · No place held'}</Pill>
          <p className="bold" style={{ fontSize: 28, lineHeight: 1.4 }}>
            Mont-Tremblant escape
          </p>
          <p className="lead">November 28 · CAD $110 / person</p>
          <p className="bold" style={{ fontSize: 20, lineHeight: 1.4 }}>
            {waitlisted ? 'Full · 6 of 6 confirmed' : 'Full · 6 / 6 confirmed · 1 student waiting'}
          </p>
          <p style={{ fontSize: 16 }}>{waitlisted ? 'Not confirmed. No cost share until you accept a place.' : 'Join the waitlist to hear when a place opens.'}</p>
          <div>
            {waitlisted ? (
              <Button to="/trips/full/waitlist">View waitlist</Button>
            ) : (
              <Button
                onClick={() => {
                  set({ waitlistJoined: true });
                  navigate('/trips/full/waitlist');
                }}
              >
                Join waitlist
              </Button>
            )}
          </div>
          <TextLink to="/trips/full">View full trip</TextLink>
        </TripCard>
      </div>
    </div>
  );
}

/* ---------------- 09c Organizing (4002:666) / 10f Trip published (4002:1784) ---------------- */
const FILTERS: { id: OrganizerFilter; label: string }[] = [
  { id: 'all', label: 'All organized · 2' },
  { id: 'pending', label: 'Pending' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'closed', label: 'Closed' },
];

export function MyTripsOrganizing() {
  const { state, set } = useStore();
  const { perPersonDisplay, showLaurentians, showDraft, showPublishedOttawa } = useDerived();
  const published = state.published;
  const showOttawa = published ? showPublishedOttawa : showDraft;
  const empty = !showLaurentians && !showOttawa;

  return (
    <div className="page">
      <AppNav active="My trips" />
      <PageHeading
        eyebrow="09c My trips · Organizing"
        title={published ? 'Your Ottawa trip is published!' : 'Trips you organize'}
        lead="Every trip you lead stays here: pending, confirmed, closed or still a draft."
      />
      <div className="stack gap-24">
        <MyTripsTabs active="organizing" />
        <p className="mt-context">Your role: organizer. Participant confirmations do not automatically confirm the trip.</p>
        <div className="row gap-16 between">
          <h2 className="bold" style={{ fontSize: 26, lineHeight: 1.4 }}>
            Your organizer dashboard
          </h2>
          <Button to="/create/destination">Create a trip</Button>
        </div>
        <div className="mt-tabs" role="tablist" aria-label="Filter by status">
          {FILTERS.map((f) => (
            <button key={f.id} type="button" role="tab" aria-selected={state.filter === f.id} className={`mt-tab mt-filter${state.filter === f.id ? ' active' : ''}`} onClick={() => set({ filter: f.id })}>
              {f.label}
            </button>
          ))}
        </div>

        {showLaurentians && <LaurentiansOrganizerCard />}

        {showOttawa &&
          (published ? (
            <TripCard>
              <Pill tone="warn">Pending · Waiting for participants</Pill>
              <p className="bold" style={{ fontSize: 28, lineHeight: 1.4 }}>
                A day in Ottawa
              </p>
              <p style={{ fontSize: 18, lineHeight: 1.4 }}>You’re the organizer · December 12, 2026 · Minimum 3 · Maximum 4</p>
              <p className="muted" style={{ fontSize: 17 }}>
                1 / 3 minimum participants confirmed · 2 more needed before you can confirm the trip.
              </p>
              <p className="muted" style={{ fontSize: 17 }}>
                CAD $360 group estimate · Estimated share:
              </p>
              <p className="bold" style={{ fontSize: 20 }}>
                {perPersonDisplay}
              </p>
              <div className="row gap-16 wrap items-center">
                <button type="button" className="btn btn-primary" disabled>
                  Confirm trip
                </button>
                <p className="muted" style={{ fontSize: 15 }}>
                  Confirm trip unlocks when at least 3 participants have confirmed.
                </p>
              </div>
            </TripCard>
          ) : (
            <TripCard>
              <Pill>
                <span className="muted">Draft · Not published yet</span>
              </Pill>
              <p className="bold" style={{ fontSize: 28, lineHeight: 1.4 }}>
                A day in Ottawa
              </p>
              <p style={{ fontSize: 18, lineHeight: 1.4 }}>You’re the organizer · December 12, 2026 · Minimum 3 · Maximum 4</p>
              <p className="muted" style={{ fontSize: 17 }}>
                1 organizer · Finish the plan and publish before collecting participant confirmations.
              </p>
              <p className="muted" style={{ fontSize: 17 }}>
                CAD $360 group estimate · Estimated share:
              </p>
              <p className="bold" style={{ fontSize: 20 }}>
                {perPersonDisplay}
              </p>
              <div>
                <Button to="/create/destination">Keep planning</Button>
              </div>
            </TripCard>
          ))}

        {empty && (
          <TripCard>
            <p className="bold" style={{ fontSize: 24, lineHeight: 1.4 }}>
              No trips with this status yet
            </p>
            <p className="lead">Confirm a ready trip to move it into Confirmed. Close a confirmed trip to stop new joins. Drafts remain under All organized.</p>
            <div>
              <Button variant="neutral" onClick={() => set({ filter: 'all' })}>
                Show all organized
              </Button>
            </div>
          </TripCard>
        )}
      </div>
    </div>
  );
}

/* ---------------- 09d My trips · Declined (4002:690) ---------------- */
export function MyTripsDeclined() {
  return (
    <div className="page">
      <AppNav active="My trips" />
      <h1 className="h1">My trips</h1>
      <div className="stack gap-24">
        <MyTripsTabs active="declined" />
        <TripCard>
          <div>
            <Pill>
              <span className="muted">Declined · No place held</span>
            </Pill>
          </div>
          <p className="bold" style={{ fontSize: 28, lineHeight: 1.4 }}>
            Ottawa day trip
          </p>
          <p className="lead">November 7, 2026 · Invitation declined</p>
          <p style={{ fontSize: 17, lineHeight: 1.4 }}>You declined this invitation. You are not included in the group’s capacity or cost sharing.</p>
          <p className="bold" style={{ fontSize: 20 }}>
            Find your next adventure instead.
          </p>
          <div>
            <Button to="/discover">Discover trips</Button>
          </div>
        </TripCard>
      </div>
    </div>
  );
}
