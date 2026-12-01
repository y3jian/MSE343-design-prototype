import { AppNav } from '../components/AppNav';
import { TripCard } from '../components/TripCard';
import { Button, PageHeading, Status } from '../components/ui';
import { useDerived, useStore, useTrips, type ProtoState } from '../state/store';
import './Search.css';

type Radius = ProtoState['radiusKm'];
const RADII: Radius[] = [50, 150, 300, 500];

/* ---------------- 14 Discover (4002:498) ---------------- */
export function Discover() {
  const { state, set } = useStore();
  const { radiusLabel } = useDerived();
  const all = useTrips();
  const inRadius = all.filter((v) => v.trip.km <= state.radiusKm).sort((a, b) => a.trip.km - b.trip.km);
  const budget = inRadius.filter((v) => v.perPerson < 100);

  return (
    <div className="page">
      <AppNav active="Discover" />
      <PageHeading eyebrow="Discover" title="A change of scenery, close to campus" lead="No destination in mind? Browse trips other McGill students are planning, by distance from campus." />
      <div className="stack gap-24">
        <section className="card" style={{ padding: 24, gap: 14 }} aria-labelledby="radius-label">
          <div className="row between gap-16 wrap">
            <p id="radius-label" className="bold" style={{ fontSize: 18 }}>
              Starting from McGill University, Montreal
            </p>
            <p className="bold" aria-live="polite" style={{ color: 'var(--success-text)' }}>
              {radiusLabel} · {inRadius.length} {inRadius.length === 1 ? 'trip' : 'trips'}
            </p>
          </div>
          <div className="row gap-12" role="radiogroup" aria-labelledby="radius-label">
            {RADII.map((r) => {
              const n = all.filter((v) => v.trip.km <= r).length;
              return (
                <button key={r} type="button" role="radio" aria-checked={state.radiusKm === r} className={`radius-chip${state.radiusKm === r ? ' selected' : ''}`} onClick={() => set({ radiusKm: r })}>
                  {r} km
                  <small>
                    {n} {n === 1 ? 'trip' : 'trips'}
                  </small>
                </button>
              );
            })}
          </div>
        </section>

        <h2 className="bold" style={{ fontSize: 28, lineHeight: 1.4 }}>
          Popular with McGill students
        </h2>
        {inRadius.length ? (
          <div className="trip-grid">
            {inRadius.map((v) => (
              <TripCard key={v.trip.id} view={v} showDistance />
            ))}
          </div>
        ) : (
          <p className="lead">No trips within {state.radiusKm} km yet. Try a wider radius.</p>
        )}

        <h2 className="bold" style={{ fontSize: 26, lineHeight: 1.4 }}>
          Budget-friendly · Under CAD $100
        </h2>
        {budget.length ? (
          <div className="trip-grid">
            {budget.map((v) => (
              <TripCard key={v.trip.id} view={v} showDistance />
            ))}
          </div>
        ) : (
          <p className="lead">No budget-friendly trips in this radius.</p>
        )}

        <section className="create-cta">
          <div className="stack gap-8 grow">
            <h2 className="h3">Nothing quite right?</h2>
            <p className="lead">Start a trip and invite other students to join you.</p>
          </div>
          <Button variant="secondary" to="/create/destination">
            Create a trip
          </Button>
        </section>
      </div>
    </div>
  );
}

/* ---------------- 16 Polls · Coming soon (4002:570) ---------------- */
export function Polls() {
  return (
    <div className="page">
      <AppNav active="Messages" />
      <PageHeading eyebrow="Messages / Polls · Coming soon" title="Decide together" lead="Date and destination polls will live right inside your trip chat." />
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
          <Button variant="secondary" to="/messages">
            ← Back to chat
          </Button>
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
      <PageHeading eyebrow="My trips / Reviews · Coming soon" title="Good trips deserve good words" lead="Post-trip reviews are on the way." />
      <section className="card" style={{ padding: 28 }}>
        <Status>Coming soon · Available after a trip</Status>
        <p className="bold" style={{ fontSize: 34, lineHeight: 1.4 }}>
          How was your adventure?
        </p>
        <p className="lead">Post-trip review preview</p>
        <div className="stack gap-8" style={{ width: 'fit-content' }}>
          <div className="row" style={{ gap: 40 }} aria-label="Rating scale preview, 1 to 5">
            {[1, 2, 3, 4, 5].map((n) => (
              <span key={n} className="bold muted" style={{ fontSize: 40 }}>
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
          <Button variant="secondary" to="/my-trips">
            ← Back to My trips
          </Button>
        </div>
      </section>
    </div>
  );
}
