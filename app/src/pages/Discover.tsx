import { AppNav } from '../components/AppNav';
import { Button, PageHeading, Status } from '../components/ui';
import './Search.css';
import { Icon } from '../components/Icon';

/* ---------------- 14 Discover: now the trip-stories feed (see Feed.tsx) ---------------- */
export { Discover } from './Feed';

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
            <Icon name="arrowLeft" size={16} /> Back to chat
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
            <Icon name="arrowLeft" size={16} /> Back to My trips
          </Button>
        </div>
      </section>
    </div>
  );
}
