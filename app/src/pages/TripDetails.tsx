import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppNav } from '../components/AppNav';
import { Modal } from '../components/Modal';
import { Avatar, Button, PageHeading, TextLink } from '../components/ui';
import { useDerived, useRoutes, useStore } from '../state/store';
import quebec from '../assets/dest-quebec.jpg';
import info from '../assets/info.svg';
import chevron from '../assets/chevron-down.svg';
import circleCheck from '../assets/circle-check.svg';
import genericAvatar from '../assets/generic-avatar.svg';
import './TripDetails.css';

/* ---------- shared bits ---------- */
function Badge({ tone = 'neutral', children }: { tone?: 'neutral' | 'success'; children: React.ReactNode }) {
  return <span className={`td-badge${tone === 'success' ? ' success' : ''}`}>{children}</span>;
}

function Person({ initials, name, meta }: { initials: string; name: string; meta: string }) {
  return (
    <div className="row gap-16 grow">
      <Avatar initials={initials} />
      <div className="stack gap-4 grow" style={{ lineHeight: 1.35 }}>
        <p className="bold" style={{ fontSize: 17 }}>
          {name}
        </p>
        <p className="muted" style={{ fontSize: 14 }}>
          {meta}
        </p>
      </div>
      <Badge>Verified</Badge>
    </div>
  );
}

function Hero({ badge, title, subtitle }: { badge?: string; title: string; subtitle: string }) {
  return (
    <div className="td-hero">
      <img src={quebec} alt="" />
      <div className="td-hero-content">
        {badge && <Badge>{badge}</Badge>}
        <p className="bold td-hero-title">{title}</p>
        <p className="bold td-hero-sub">{subtitle}</p>
      </div>
    </div>
  );
}

const ITINERARY = [
  { time: '11:00 a.m.', what: 'Old Quebec & viewpoints' },
  { time: '1:00 p.m.', what: 'Lunch & free time' },
  { time: '6:00 p.m.', what: 'Return to Montreal · Arrive 9 p.m.' },
];
const COSTS = [
  ['Transport · fuel & parking', '$40'],
  ['Food allowance', '$30'],
  ['Activities / admission', '$20'],
  ['Accommodation · day trip', '$0'],
];

/* ---------------- Quebec City details — 115:16194 (pre-join) & 06b 4002:2099 (confirmed) ---------------- */
export function QuebecTrip() {
  const { state, set, toggle } = useStore();
  const { saveLabel } = useDerived();
  const navigate = useNavigate();
  const confirmed = state.quebecConfirmed;
  const costsOpen = !!state.expanded['details/costs'];
  const [joinOpen, setJoinOpen] = useState(false);

  const saveInterested = () => {
    set({ savedInterested: true });
    navigate('/my-trips/interested');
  };

  return (
    <div className="page" style={{ gap: 24, paddingBottom: 40 }}>
      <AppNav active="Find trips" />

      <div className="row gap-24 responsive-row">
        <div className="stack gap-8 grow">
          <p className="bold muted" style={{ fontSize: 14, textTransform: 'uppercase' }}>
            Find trips / Quebec City
          </p>
          <h1 className="bold" style={{ fontSize: 48, lineHeight: 1.08 }}>
            A day in Old Quebec
          </h1>
        </div>
        {confirmed ? (
          <Button variant="neutral" to="/my-trips">
            View my trips
          </Button>
        ) : (
          <Button variant="neutral" onClick={saveInterested} aria-pressed={state.savedInterested}>
            {saveLabel}
          </Button>
        )}
      </div>

      <Hero
        badge={confirmed ? 'McGill students · 1 place open' : 'McGill students · 2 places open'}
        title="Quebec City, QC"
        subtitle="Saturday, November 14 · Montreal 8:00 a.m. → Montreal 9:00 p.m."
      />

      <div className="row items-start gap-32 responsive-row">
        <div className="stack gap-24 grow">
          {/* Who's going */}
          <section className="td-card">
            <h2 className="td-card-title">Who's going</h2>
            <Person initials="A" name="Amélie Roy" meta="Organizer · McGill · MA History, Fall 2026" />
            <div className="stack gap-16">
              <div className="row gap-12 wrap">
                <Badge tone="success">{confirmed ? '4 confirmed' : '3 confirmed'}</Badge>
                <Badge>Minimum 3 · Maximum 5</Badge>
                <Badge>1 interested · No place held</Badge>
              </div>
              <div className="divider" style={{ background: 'var(--line)' }} />
              <div className="row items-start gap-32 responsive-row">
                <Person initials="N" name="Noah Patel" meta="McGill · Undergraduate" />
                <Person initials="M" name="Mei Lin" meta="McGill · Exchange student" />
              </div>
              {confirmed && (
                <p className="bold" style={{ fontSize: 16 }}>
                  Sophia Laurent · You · Confirmed
                </p>
              )}
            </div>
            <div>
              <Button variant="neutral" to="/companion/amelie">
                View profiles
              </Button>
            </div>
          </section>

          {/* Itinerary */}
          <section className="td-card">
            <h2 className="td-card-title">The day at a glance</h2>
            <div className="td-stop">
              <p className="td-time">8:00 a.m.</p>
              <div className="stack" style={{ gap: 6, lineHeight: 1.35 }}>
                <p className="bold" style={{ fontSize: 17 }}>
                  Depart McGill
                </p>
                <p className="muted" style={{ fontSize: 15 }}>
                  {confirmed ? 'Pickup details in trip chat' : 'Pickup point shared after joining'}
                </p>
              </div>
            </div>
            <div className="stack gap-16">
              {ITINERARY.map((s) => (
                <div key={s.time} className="td-stop">
                  <p className="td-time">{s.time}</p>
                  <p className="bold" style={{ fontSize: 17, lineHeight: 1.35 }}>
                    {s.what}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Getting there */}
          <section className="td-card">
            <h2 className="td-card-title">Getting there</h2>
            <div className="td-notice">
              <img src={info} width={20} height={20} alt="" />
              <div className="stack" style={{ gap: 6, lineHeight: 1.35 }}>
                <p className="bold" style={{ fontSize: 17 }}>
                  {confirmed ? 'Carpool confirmed' : 'Agreed carpool'}
                </p>
                <p style={{ fontSize: 15 }}>Amélie drives · CAD $40 for fuel &amp; parking</p>
              </div>
            </div>
            <p style={{ fontSize: 16, lineHeight: 1.35 }}>Cost increases require your approval.</p>
          </section>
        </div>

        {/* Estimate */}
        <aside className="td-card td-aside">
          <h2 className="td-card-title">Trip estimate</h2>
          <div>
            <Badge tone="success">$30 under your $120 budget</Badge>
          </div>
          <div className="stack gap-16">
            <div className="row between gap-20 bold">
              <p style={{ fontSize: 16 }}>Per person</p>
              <p style={{ fontSize: 30 }}>CAD $90</p>
            </div>
            <p className="muted" style={{ fontSize: 14 }}>
              No payment now
            </p>
          </div>
          <p className="bold" style={{ fontSize: 17, lineHeight: 1.4 }}>
            Group estimate · CAD ${confirmed ? 360 : 270}
          </p>
          <div className="stack gap-16">
            {COSTS.map(([k, v]) => (
              <div key={k} className="row between gap-20" style={{ fontSize: 16 }}>
                <p className="muted">{k}</p>
                <p>{v}</p>
              </div>
            ))}
            <div className="divider" style={{ background: 'var(--line)' }} />
          </div>
          <button type="button" className="td-more" aria-expanded={costsOpen} onClick={() => toggle('details/costs')}>
            {costsOpen ? 'Hide details' : 'Included & extras'}
            <img src={chevron} width={16} height={16} alt="" style={{ transform: costsOpen ? 'rotate(180deg)' : undefined }} />
          </button>
          {costsOpen && (
            <div className="stack gap-12 td-inclusions">
              <div>
                <p className="bold">Included in this estimate</p>
                <p className="muted">Return carpool, food and activities. No overnight stay.</p>
              </div>
              <div>
                <p className="bold">Not included</p>
                <p className="muted">Shopping and extra snacks are extra.</p>
              </div>
            </div>
          )}
          {confirmed ? (
            <Button className="btn-plan" to="/messages">
              Open trip chat
            </Button>
          ) : (
            <Button
              className="btn-plan"
              onClick={() => {
                set({ consent: false, showConsentError: false });
                setJoinOpen(true);
              }}
            >
              Join trip
            </Button>
          )}
          <p className="muted" style={{ fontSize: 14, lineHeight: 1.35 }}>
            {confirmed ? 'Your place is confirmed' : 'Join by Nov 10 · 2 places left'}
          </p>
        </aside>
      </div>

      <JoinModal open={joinOpen} onClose={() => setJoinOpen(false)} />
    </div>
  );
}

/* ---------------- M3 · Review your place (overlay 6004:425) ---------------- */
function JoinModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, set } = useStore();
  const navigate = useNavigate();

  const confirm = () => {
    if (!state.consent) {
      set({ showConsentError: true });
      return;
    }
    set({ quebecConfirmed: true, savedInterested: false });
    onClose();
    navigate('/trips/quebec-city/joined');
  };

  return (
    <Modal open={open} onClose={onClose} labelledBy="join-title">
      <h2 id="join-title" className="h2">
        Join this trip?
      </h2>
      <div style={{ color: '#52637d', fontSize: 16, lineHeight: 1.4 }}>
        <p>Old Quebec · Sat, Nov 14</p>
        <p>8 a.m.–9 p.m. · Return to McGill</p>
      </div>
      <div className="stack gap-8" style={{ background: 'var(--surface-subtle)', borderRadius: 16, padding: 20, lineHeight: 1.4 }}>
        <p className="h2">CAD $90 / person</p>
        <div style={{ fontSize: 16 }}>
          <p>Transport $40 · Food $30</p>
          <p>Activities $20 · Stay $0</p>
        </div>
        <p style={{ color: '#52637d', fontSize: 14 }}>No payment now. Shopping &amp; extra snacks not included.</p>
      </div>
      <p className="body">You’ll be participant 4 of 5. Amélie will be notified.</p>
      <p className="body">Group estimate: CAD $360. Higher costs need your approval.</p>
      <label className={`consent${state.showConsentError ? ' error' : ''}`}>
        <input
          type="checkbox"
          className="sr-only"
          checked={state.consent}
          onChange={(e) => set({ consent: e.target.checked, showConsentError: false })}
        />
        <span className={`consent-box${state.consent ? ' on' : ''}`} aria-hidden="true">
          {state.consent ? '✓' : ''}
        </span>
        <span className="bold">I agree to the schedule, carpool and CAD $90 estimate.</span>
      </label>
      {state.showConsentError && (
        <p role="alert" className="bold" style={{ color: 'var(--danger-text)', fontSize: 15 }}>
          Agree to the plan to continue.
        </p>
      )}
      <div className="stack gap-12">
        <Button className="btn-plan" onClick={confirm}>
          Confirm &amp; join
        </Button>
        <Button variant="neutral" block onClick={onClose}>
          Cancel
        </Button>
      </div>
    </Modal>
  );
}

/* ---------------- Trip joined · Quebec City (115:16381) ---------------- */
export function QuebecJoined() {
  const { set } = useStore();
  const routes = useRoutes();
  const navigate = useNavigate();
  const [cancelOpen, setCancelOpen] = useState(false);

  return (
    <div className="page" style={{ gap: 24, paddingBottom: 40 }}>
      <AppNav active="My trips" />
      <div className="stack gap-8">
        <p className="bold muted" style={{ fontSize: 14 }}>
          MY TRIPS
        </p>
        <h1 className="bold" style={{ fontSize: 48, lineHeight: 1.08 }}>
          You’re going to Quebec City
        </h1>
        <p className="lead" style={{ lineHeight: 1.35 }}>
          Amélie has been notified.
        </p>
      </div>
      <div className="td-success">
        <img src={circleCheck} width={20} height={20} alt="" />
        <p className="bold">Place confirmed · 4 of 5 participants</p>
      </div>
      <Hero title="A day in Old Quebec" subtitle="Nov 14 · 8 a.m.–9 p.m. · McGill" />
      <section className="td-card" style={{ gap: 20 }}>
        <div className="row items-start gap-24 responsive-row">
          <div className="stack grow" style={{ gap: 6 }}>
            <p className="muted" style={{ fontSize: 14 }}>
              ESTIMATE / PERSON
            </p>
            <p className="bold" style={{ fontSize: 30, lineHeight: 1.35 }}>
              CAD $90
            </p>
            <p className="muted" style={{ fontSize: 16 }}>
              Group total · CAD $360
            </p>
          </div>
          <div className="stack" style={{ gap: 6, width: 220, lineHeight: 1.35 }}>
            <p className="muted" style={{ fontSize: 14 }}>
              GROUP SIZE
            </p>
            <p className="bold" style={{ fontSize: 28 }}>
              4 / 5 confirmed
            </p>
            <p className="muted" style={{ fontSize: 15 }}>
              Minimum 3 · 1 place left
            </p>
          </div>
        </div>
        <div className="row gap-12 responsive-row">
          <Button className="btn-plan grow" to="/messages">
            Open trip chat
          </Button>
          <Button variant="neutral" to={routes.quebecDetails}>
            View trip details
          </Button>
          <button type="button" className="btn btn-neutral td-cancel" onClick={() => setCancelOpen(true)}>
            Cancel
          </button>
        </div>
      </section>

      <Modal open={cancelOpen} onClose={() => setCancelOpen(false)} labelledBy="cancel-title" width={480}>
        <h2 id="cancel-title" className="h2">
          Cancel your place?
        </h2>
        <p className="body">Amélie will be notified and your place will open up for another student.</p>
        <div className="stack gap-12">
          <button
            type="button"
            className="btn btn-plan td-cancel"
            onClick={() => {
              set({ quebecConfirmed: false, consent: false });
              navigate('/trips/quebec-city');
            }}
          >
            Cancel my place
          </button>
          <Button variant="neutral" block onClick={() => setCancelOpen(false)}>
            Keep my place
          </Button>
        </div>
      </Modal>
    </div>
  );
}

/* ---------------- 07 Companion profile (4002:282) ---------------- */
export function CompanionProfile() {
  const routes = useRoutes();
  return (
    <div className="page">
      <AppNav active="Find trips" />
      <PageHeading eyebrow="07 Companion profile" title="Meet Amélie" lead="Get to know the student behind your next adventure." />
      <div className="row items-start gap-20 responsive-row">
        <section className="card" style={{ width: 820, padding: 28 }}>
          <p className="status match">Verified university email</p>
          <div className="row gap-20">
            <span className="profile-pic">
              <img src={genericAvatar} width={71} height={72} alt="" />
              <span className="profile-pic-check" aria-label="Verified university email" />
            </span>
            <p className="bold" style={{ fontSize: 40, lineHeight: 1.4 }}>
              Amélie Roy
            </p>
          </div>
          <p className="bold" style={{ fontSize: 24, lineHeight: 1.4 }}>
            McGill University
          </p>
          <p className="lead">MA History · Year 1 · Fall 2026</p>
          <p className="status neutral match" style={{ color: 'var(--ink)' }}>
            Exchange student · No
          </p>
          <p className="bold" style={{ fontSize: 26, lineHeight: 1.4 }}>
            A little about Amélie
          </p>
          <p style={{ fontSize: 20, lineHeight: 1.4 }}>
            I’m always up for historic streets, a good café and a day outside Montreal. I like clear plans, shared costs and a little room to explore.
          </p>
          <div className="row gap-20">
            {['Culture', 'Food', 'Day trips'].map((t) => (
              <p key={t} className="status neutral match grow" style={{ color: 'var(--ink)' }}>
                {t}
              </p>
            ))}
          </div>
          <p className="bold" style={{ fontSize: 24, lineHeight: 1.4 }}>
            Travel style
          </p>
          <p className="lead">Budget-conscious · Small groups · Thoughtful planning</p>
          <div className="row gap-10">
            <Button to="/messages" className="btn-success">
              Chat
            </Button>
            <Button to={routes.quebecDetails}>Back to trip</Button>
          </div>
        </section>
        <aside className="card" style={{ width: 516, padding: 28, lineHeight: 1.4 }}>
          <p className="bold" style={{ fontSize: 32 }}>
            6 trips joined
          </p>
          <p className="lead">3 trips organized · Member since 2025</p>
          <p className="bold" style={{ fontSize: 18 }}>
            Upcoming · Organizer
          </p>
          <TextLink to={routes.quebecDetails}>
            <span style={{ fontSize: 20, fontWeight: 400 }}>
              A day in Old Quebec
              <br />
              November 14, 2026
            </span>
          </TextLink>
          <p className="bold" style={{ fontSize: 20 }}>
            Previously explored
          </p>
          <p className="lead">Ottawa · Mont-Tremblant · Eastern Townships</p>
        </aside>
      </div>
    </div>
  );
}

/* ---------------- 06c / 06d Extra trip details (4002:2546, 4002:2627) ---------------- */
interface ExtraTrip {
  key: 'extra1Joined' | 'extra2Joined';
  title: string;
  confirmedTotal: number;
  perPerson: number;
  breakdown: string;
  plan: string[];
}
const EXTRA_TRIPS: Record<string, ExtraTrip> = {
  'laurentians-day': {
    key: 'extra1Joined',
    title: 'A day in the Laurentians',
    confirmedTotal: 315,
    perPerson: 105,
    breakdown: 'Transport $55 · Food $30 · Activities $20',
    plan: ['8:00 · McGill pickup', '10:00 · Village walk and scenic stops', '13:00 · Lunch together', '18:00 · Return to Montreal'],
  },
  'mont-saint-hilaire': {
    key: 'extra2Joined',
    title: 'Mont-Saint-Hilaire hike',
    confirmedTotal: 195,
    perPerson: 65,
    breakdown: 'Transport $25 · Food $25 · Activities $15',
    plan: ['8:00 · McGill pickup', '9:00 · Trailhead and safety briefing', '12:00 · Picnic and summit views', '17:00 · Return to Montreal'],
  },
};

export function ExtraTripDetails({ slug }: { slug: keyof typeof EXTRA_TRIPS }) {
  const t = EXTRA_TRIPS[slug];
  const { state, set } = useStore();
  const joined = state[t.key];
  return (
    <div className="page">
      <AppNav active="Find trips" />
      <PageHeading eyebrow="Find trips / Trip details" title={t.title} lead="November 14, 2026 · Day trip · Verified McGill companions" />
      <section className="card" style={{ padding: 28, borderRadius: 20, border: 0 }}>
        <p className="bold" style={{ fontSize: 32, lineHeight: 1.4 }}>
          {t.title}
        </p>
        <p style={{ fontSize: 20, lineHeight: 1.4 }}>November 14 · Meet at McGill University</p>
        {joined ? (
          <div className="extra-box success" role="status">
            <p style={{ fontSize: 19 }}>You’re confirmed · 4 / 5 places held</p>
            <p style={{ fontSize: 26 }}>
              CAD ${t.perPerson} per person · CAD ${t.perPerson * 4} current group estimate
            </p>
          </div>
        ) : (
          <div className="extra-box">
            <p style={{ fontSize: 19 }}>3 confirmed · Minimum 3 · Maximum 5 · 2 places open</p>
            <div style={{ fontSize: 26 }}>
              <p>Current group estimate · CAD ${t.confirmedTotal} total</p>
              <p>CAD ${t.perPerson} per person</p>
            </div>
          </div>
        )}
        <p className="lead">Per-person estimate · {t.breakdown}</p>
        <p className="bold" style={{ fontSize: 24, lineHeight: 1.4 }}>
          The plan
        </p>
        <div style={{ fontSize: 18, lineHeight: 1.4 }}>
          {t.plan.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <p className="bold" style={{ fontSize: 24, lineHeight: 1.4 }}>
          Your companions
        </p>
        <div style={{ fontSize: 18, lineHeight: 1.4 }}>
          <p>Amélie Roy · Organizer · Confirmed</p>
          <p>Noah Patel · Confirmed</p>
          <p>Mei Lin · Exchange student · Confirmed</p>
          {joined && <p className="bold">Sophia Laurent · You · Confirmed</p>}
        </div>
        <p className="body muted">Confirm only if you accept the plan and CAD ${t.perPerson} estimated share. No payment is collected here.</p>
        {!joined && (
          <div>
            <Button onClick={() => set({ [t.key]: true } as Partial<typeof state>)}>Confirm join</Button>
          </div>
        )}
        <TextLink to="/search">
          <span style={{ fontSize: 17 }}>Back to search results</span>
        </TextLink>
      </section>
    </div>
  );
}
