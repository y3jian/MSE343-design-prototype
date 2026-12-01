import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppNav } from '../components/AppNav';
import { Button, PageHeading, Status, TextLink } from '../components/ui';
import { useDerived, useRoutes, useStore, type ProtoState } from '../state/store';
import './Search.css';

type Radius = ProtoState['radiusKm'];
const RADII: Radius[] = [50, 150, 300, 500];

/* ---------------- 14 Discover (4002:498) ---------------- */
export function Discover() {
  const { state, set } = useStore();
  const { radiusLabel } = useDerived();
  const routes = useRoutes();
  // Chips preview a radius; "Apply radius" commits it (Figma sets the radius directly on chip tap — both paths work here).
  const [pending, setPending] = useState<Radius>(state.radiusKm);

  const choose = (r: Radius) => {
    setPending(r);
    set({ radiusKm: r });
  };

  const trips = [
    { title: 'A day in Old Quebec', km: 255, date: 'Nov 14', tags: ['Popular', 'Culture'], price: 90, to: routes.quebecDetails },
    { title: 'Mont-Tremblant escape', km: 110, date: 'Nov 28', tags: ['Full trip', 'Nature'], price: 110, to: '/trips/full' },
    { title: 'Mont-Saint-Hilaire hike', km: 32, date: 'Nov 14', tags: ['Budget-friendly', 'Outdoors'], price: 65, to: '/trips/mont-saint-hilaire' },
  ].filter((t) => t.km <= state.radiusKm);
  const budget = trips.filter((t) => t.price < 100);

  const TripGrid = ({ list }: { list: typeof trips }) => (
    <div className="search-grid">
      {list.map((t) => (
        <article key={t.title} className="card" style={{ padding: 28 }}>
          <h3 className="bold" style={{ fontSize: 27, lineHeight: 1.4 }}>
            {t.title}
          </h3>
          <p className="body muted">
            {t.date} · Approx. {t.km} km from McGill
          </p>
          <div className="row gap-20">
            {t.tags.map((tag) => (
              <span key={tag} className="status grow match-tag">
                {tag}
              </span>
            ))}
          </div>
          <p className="bold" style={{ fontSize: 24, lineHeight: 1.4 }}>
            CAD ${t.price} / person
          </p>
          <p className="small muted">Verified university students · Shared travel plan</p>
          <div>
            <Button to={t.to}>View trip</Button>
          </div>
        </article>
      ))}
    </div>
  );

  return (
    <div className="page">
      <AppNav active="Discover" />
      <PageHeading eyebrow="14 Discover" title="A change of scenery, close to campus" lead="Explore popular escapes and budget-friendly plans with McGill students." />
      <div className="stack gap-24">
        <section className="card" style={{ padding: 28 }}>
          <form
            className="row items-start gap-20 responsive-row"
            onSubmit={(e) => {
              e.preventDefault();
              set({ radiusKm: pending });
            }}
          >
            <label className="field grow">
              <span className="bold muted" style={{ fontSize: 14, lineHeight: 1.4 }}>
                Starting point
              </span>
              <input className="input search-value" defaultValue="McGill University, Montreal" />
            </label>
            <div className="field grow">
              <span className="bold muted" style={{ fontSize: 14, lineHeight: 1.4 }}>
                Distance radius
              </span>
              <p className="input search-value" aria-live="polite">
                {radiusLabel}
              </p>
            </div>
            <button type="submit" className="btn btn-primary">
              Apply radius
            </button>
          </form>
          <div className="row gap-20" role="radiogroup" aria-label="Distance radius">
            {RADII.map((r) => (
              <button
                key={r}
                type="button"
                role="radio"
                aria-checked={state.radiusKm === r}
                className={`radius-chip${state.radiusKm === r ? ' selected' : ''}`}
                onClick={() => choose(r)}
              >
                {r} km
              </button>
            ))}
          </div>
        </section>

        <h2 className="bold" style={{ fontSize: 28, lineHeight: 1.4 }}>
          Popular with McGill students
        </h2>
        {trips.length ? <TripGrid list={trips} /> : <p className="lead">No popular trips within {state.radiusKm} km yet. Try a wider radius.</p>}

        <h2 className="bold" style={{ fontSize: 26, lineHeight: 1.4 }}>
          Budget-friendly · Under CAD $100
        </h2>
        {budget.length ? <TripGrid list={budget} /> : <p className="lead">No budget-friendly trips in this radius.</p>}
      </div>
    </div>
  );
}

/* ---------- shared waitlist side panel ---------- */
function WaitlistExplainer() {
  return (
    <aside className="card" style={{ width: 516, padding: 28, lineHeight: 1.4 }}>
      <p className="bold" style={{ fontSize: 26 }}>
        What happens next?
      </p>
      <ol className="waitlist-steps">
        <li>
          <span>01</span>A confirmed traveler leaves.
        </li>
        <li>
          <span>02</span>The next person in line gets a notification.
        </li>
        <li>
          <span>03</span>Review the latest cost, then accept your place.
        </li>
      </ol>
      <p className="muted" style={{ fontSize: 17 }}>
        Your cost may change with the final confirmed group. You’ll see the estimate before confirming.
      </p>
    </aside>
  );
}

function TremblantHeader() {
  return (
    <>
      <p className="bold" style={{ fontSize: 34, lineHeight: 1.4 }}>
        Mont-Tremblant escape
      </p>
      <p className="lead">November 28, 2026 · Day trip · McGill companions</p>
      <Status tone="warn">Full · 6 / 6 confirmed</Status>
      <p className="bold" style={{ fontSize: 28, lineHeight: 1.4 }}>
        CAD $110 / person
      </p>
      <p className="muted" style={{ fontSize: 17 }}>
        Minimum 4 · Maximum 6 · Confirm by November 23
      </p>
    </>
  );
}

/* ---------------- 15a Full trip (4002:522) ---------------- */
export function FullTrip() {
  const { state, set } = useStore();
  const navigate = useNavigate();
  return (
    <div className="page">
      <AppNav active="Find trips" />
      <PageHeading eyebrow="15a Full trip" title="This trip has a full crew" lead="Join the waitlist and be first to hear when a place opens." />
      <div className="row items-start gap-20 responsive-row">
        <section className="card" style={{ width: 820, padding: 28 }}>
          <TremblantHeader />
          <p className="bold" style={{ fontSize: 26, lineHeight: 1.4 }}>
            There’s still a chance to join.
          </p>
          <p style={{ fontSize: 18, lineHeight: 1.4 }}>1 student is waiting. Join now and you’ll be #2. Joining the waitlist does not reserve a place or add you to the cost split.</p>
          <div>
            {state.waitlistJoined ? (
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
          <TextLink to="/discover">
            <span style={{ fontSize: 17 }}>Keep browsing trips</span>
          </TextLink>
        </section>
        <WaitlistExplainer />
      </div>
    </div>
  );
}

/* ---------------- 15b Waitlist joined (4002:546) ---------------- */
export function WaitlistJoined() {
  const { state, set } = useStore();
  const navigate = useNavigate();
  if (!state.waitlistJoined) {
    // Visiting directly without being on the list → show the full-trip screen instead.
    return <FullTrip />;
  }
  return (
    <div className="page">
      <AppNav active="Find trips" />
      <PageHeading eyebrow="15b Waitlist joined" title="You’re on the list, Sophia" lead="We’ll let you know as soon as a spot becomes available." />
      <div className="row items-start gap-20 responsive-row">
        <section className="card" style={{ width: 820, padding: 28 }}>
          <TremblantHeader />
          <Status>You’re #2 on the waitlist</Status>
          <p className="bold" style={{ fontSize: 28, lineHeight: 1.4 }}>
            We’ll notify you when a place opens.
          </p>
          <p style={{ fontSize: 18, lineHeight: 1.4 }}>You are not confirmed yet. If offered a spot, review the current cost and confirm before the offer expires.</p>
          <div>
            <Button to="/my-trips/interested">View my trips</Button>
          </div>
          <TextLink
            onClick={() => {
              set({ waitlistJoined: false });
              navigate('/trips/full');
            }}
          >
            <span style={{ fontSize: 17 }}>Leave waitlist</span>
          </TextLink>
        </section>
        <WaitlistExplainer />
      </div>
    </div>
  );
}

/* ---------------- 16 Polls · Coming soon (4002:570) ---------------- */
export function Polls() {
  return (
    <div className="page">
      <AppNav active="Messages" />
      <PageHeading eyebrow="16 Polls · Coming soon" title="Decide together" lead="Date and destination polls will live right inside your trip chat." />
      <section className="card" style={{ padding: 28 }}>
        <Status>Coming soon · Inside trip chat</Status>
        <p className="bold" style={{ fontSize: 30, lineHeight: 1.4 }}>
          Which day works for everyone?
        </p>
        <p className="muted" style={{ fontSize: 17 }}>
          Preview · This poll isn’t open for voting yet.
        </p>
        {[
          ['Saturday, Dec 5', '3 votes · 75%', 75],
          ['Sunday, Dec 6', '1 vote · 25%', 25],
        ].map(([day, votes, pct]) => (
          <div key={day} className="poll-option" aria-disabled="true">
            <span className="poll-bar" style={{ width: `${pct}%` }} />
            <p className="bold" style={{ fontSize: 20 }}>
              {day}
            </p>
            <p className="lead">{votes}</p>
          </div>
        ))}
        <p style={{ fontSize: 18, lineHeight: 1.4 }}>Date and destination polls will help your group choose a plan without a long message thread.</p>
        <div>
          <Button to="/messages/laurentians">Back to chat</Button>
        </div>
      </section>
    </div>
  );
}

/* ---------------- 17 Reviews · Coming soon (4002:594) ---------------- */
export function Reviews() {
  return (
    <div className="page">
      <AppNav active="My trips" />
      <PageHeading eyebrow="17 Reviews · Coming soon" title="Good trips deserve good words" lead="Post-trip reviews are on the way." />
      <section className="card" style={{ padding: 28 }}>
        <Status>Coming soon · Available after a trip</Status>
        <p className="bold" style={{ fontSize: 34, lineHeight: 1.4 }}>
          How was your adventure?
        </p>
        <p className="lead">A day in Old Quebec · Post-trip review preview</p>
        <div className="stack gap-8" style={{ width: 'fit-content' }}>
          <div className="row" style={{ gap: 40 }} aria-label="Rating scale preview, 1 to 5">
            {[1, 2, 3, 4, 5].map((n) => (
              <span key={n} className="bold" style={{ fontSize: 40 }}>
                {n}
              </span>
            ))}
          </div>
          <div className="row between muted" style={{ fontSize: 16 }}>
            <span>Not great</span>
            <span>Loved it</span>
          </div>
        </div>
        <div className="stack gap-20" style={{ background: 'var(--surface-subtle)', borderRadius: 16, padding: 24, lineHeight: 1.4 }}>
          <p className="bold" style={{ fontSize: 22 }}>
            What made this trip memorable?
          </p>
          <p className="lead">You’ll be able to share a rating and a short review after your trip. Reviews are not open for submission yet.</p>
        </div>
        <div>
          <Button to="/my-trips">Back to trips</Button>
        </div>
      </section>
    </div>
  );
}
