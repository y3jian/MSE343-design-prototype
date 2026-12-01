import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AppNav } from '../components/AppNav';
import { Button, PageHeading, Status } from '../components/ui';
import { useDerived, useStore, type OrganizerState } from '../state/store';
import './Organizer.css';

const PARTICIPANTS = [
  { name: 'Sophia Laurent', meta: 'McGill · Organizer', status: 'Confirmed' },
  { name: 'Noah Patel', meta: 'McGill · Undergraduate', status: 'Confirmed' },
  { name: 'Mei Lin', meta: 'McGill · Exchange student', status: 'Confirmed' },
  { name: 'Amélie Roy', meta: 'McGill · MA History', status: 'Confirmed' },
  { name: 'Emma Chen', meta: 'McGill · Undergraduate', status: 'Interested' },
  { name: 'Lucas Martin', meta: 'Left the trip · Cost recalculated', status: 'Declined' },
  { name: 'Jules Tremblay', meta: 'Queue position #1 · Place not held', status: 'Waitlisted' },
];

const TONE_COLOR = { success: 'var(--success-text)', warn: 'var(--warn-text)', neutral: 'var(--muted)' } as const;

/* ---------------- 11 Organizer · Manage trip (4002:426) ---------------- */
export function ManageTrip() {
  const { state } = useStore();
  const { statusLabel, statusTone } = useDerived();
  const { state: navState } = useLocation() as { state?: { saved?: boolean } };

  return (
    <div className="page">
      <AppNav active="My trips" />
      <PageHeading eyebrow="11 Organizer · Manage trip" title="Your trip, at a glance" lead="Keep your group, capacity and estimated costs in sync." />
      <div className="stack gap-24">
        {navState?.saved && <Status>Changes saved · Confirmed travelers have been notified.</Status>}
        <div className="org-lifecycle">
          <p className="bold grow" style={{ fontSize: 18, color: TONE_COLOR[statusTone] }}>
            {statusLabel}
          </p>
          {state.organizerState === 'pending' && <Button to="/organizer/laurentians/confirm">Confirm trip</Button>}
          {state.organizerState === 'confirmed' && <Button to="/organizer/laurentians/close">Close trip</Button>}
          <Button to="/my-trips/organizing">Organizing</Button>
        </div>

        <div className="row items-start gap-20 responsive-row">
          <section className="card" style={{ width: 860, padding: 28 }}>
            <p className="bold" style={{ fontSize: 30, lineHeight: 1.4 }}>
              Laurentians cabin weekend
            </p>
            <p className="lead">December 5–6, 2026 · Organized by you</p>
            <p className="bold" style={{ fontSize: 23, lineHeight: 1.4 }}>
              4 / 5 confirmed · Minimum 3
            </p>
            <div className="org-capacity" role="img" aria-label="4 of 5 places filled">
              {[1, 2, 3, 4, 5].map((n) => (
                <span key={n} className={n <= 4 ? 'filled' : ''} />
              ))}
            </div>
            <p className="bold" style={{ fontSize: 24, lineHeight: 1.4 }}>
              Participants
            </p>
            {PARTICIPANTS.map((p) => (
              <div key={p.name} className="row gap-20">
                <div className="stack grow" style={{ gap: 2, lineHeight: 1.4 }}>
                  <p className="bold" style={{ fontSize: 18 }}>
                    {p.name}
                  </p>
                  <p className="muted" style={{ fontSize: 14 }}>
                    {p.meta}
                  </p>
                </div>
                <p className={`status org-status${p.status === 'Confirmed' ? '' : ' neutral'}`}>{p.status}</p>
              </div>
            ))}
          </section>

          <aside className="card" style={{ width: 476, padding: 28, lineHeight: 1.4 }}>
            <p className="bold" style={{ fontSize: 30 }}>
              CAD $450 total
            </p>
            <p className="bold" style={{ fontSize: 25 }}>
              CAD $112.50 / person
            </p>
            <p className="body muted">$450 ÷ 4 confirmed participants</p>
            <Status tone="warn">Lucas left · Cost updated</Status>
            <p style={{ fontSize: 18 }}>Previously $90 each with 5 travelers. Notify the group and ask them to accept the new estimate.</p>
            <div className="row gap-12 wrap">
              <Button to="/organizer/laurentians/edit">Edit trip</Button>
              <Button to="/messages/laurentians">Open trip chat</Button>
            </div>
            <p className="bold" style={{ fontSize: 17 }}>
              Next in line: Jules · Waitlisted
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}

/* ---------------- 11a Organizer · Edit trip (4002:1956) ---------------- */
export function EditTrip() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: 'Laurentians cabin weekend',
    where: 'Laurentians, QC · December 5–6, 2026',
    cost: '$450',
    size: '3 / 5',
    meeting: 'McGill University · Roddick Gates',
  });
  const fields: [keyof typeof form, string][] = [
    ['name', 'Trip name'],
    ['where', 'Destination and dates'],
    ['cost', 'Full group cost · CAD'],
    ['size', 'Minimum / maximum participants'],
    ['meeting', 'Meeting point'],
  ];
  return (
    <div className="page">
      <AppNav active="My trips" />
      <PageHeading eyebrow="Organizer / Edit trip" title="Keep your trip up to date" lead="Update your plan and make changes clear to the whole group." />
      <form
        className="card"
        onSubmit={(e) => {
          e.preventDefault();
          navigate('/organizer/laurentians', { state: { saved: true } });
        }}
      >
        {fields.map(([k, label]) => (
          <label key={k} className="field">
            <span className="label">{label}</span>
            <input className="input org-input" value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
          </label>
        ))}
        <p style={{ fontSize: 17, lineHeight: 1.4 }}>Changes to dates or costs must be shared with confirmed travelers. A higher cost needs their reconfirmation.</p>
        <div className="row gap-16">
          <button type="submit" className="btn btn-primary">
            Save changes
          </button>
          <Button variant="neutral" to="/organizer/laurentians">
            Discard
          </Button>
        </div>
      </form>
    </div>
  );
}

/* ---------------- 09f Confirm trip (4013:421) / 09g Close trip (4013:492) ---------------- */
function OrganizerDecision({ kind }: { kind: 'confirm' | 'close' }) {
  const { set } = useStore();
  const navigate = useNavigate();
  const confirm = kind === 'confirm';
  const next: OrganizerState = confirm ? 'confirmed' : 'closed';

  return (
    <div className="page">
      <AppNav active="My trips" />
      <PageHeading
        eyebrow={confirm ? 'My trips / Organizing / Confirm' : 'My trips / Organizing / Close'}
        title={confirm ? 'Ready to confirm your trip?' : 'Close this trip to new joins?'}
        lead={confirm ? 'Confirming the trip is your decision as organizer—not the same as a participant confirming a place.' : undefined}
      />
      <section className="card" style={{ padding: 28, gap: 18 }}>
        <p className="bold" style={{ fontSize: 32, lineHeight: 1.4 }}>
          Laurentians cabin weekend
        </p>
        <p className="bold" style={{ fontSize: 20, lineHeight: 1.4 }}>
          You’re the organizer · December 5–6, 2026
        </p>
        <p style={{ fontSize: 20, lineHeight: 1.4 }}>4 confirmed participants · Minimum 3 reached · Maximum 5</p>
        <p className="bold" style={{ fontSize: 24, lineHeight: 1.4 }}>
          CAD $450 total ÷ 4 participants = CAD $112.50 each
        </p>
        <div className={`org-next${confirm ? ' success' : ''}`}>
          <p className="bold" style={{ fontSize: 24 }}>
            {confirm ? 'The group is ready. Make the plan official.' : 'Keep the current group, close the remaining place.'}
          </p>
          <p style={{ fontSize: 18 }}>
            {confirm
              ? 'Your trip changes from Pending to Confirmed. It remains in Organizing and also appears under Confirmed with your organizer role. No payment is collected.'
              : 'Your trip moves to Closed in Organizing. It remains in Confirmed because you’re still attending. The group, chat and agreed estimate stay unchanged.'}
          </p>
        </div>
        <p className="muted" style={{ fontSize: 17 }}>
          {confirm
            ? 'Confirm only after reviewing the final dates, itinerary and current estimate with your group.'
            : 'Closing to new joins does not cancel the trip or remove existing participants.'}
        </p>
        <div className="row gap-16">
          <Button
            onClick={() => {
              set({ organizerState: next, filter: next });
              navigate('/my-trips/organizing');
            }}
          >
            {confirm ? 'Confirm trip' : 'Close trip'}
          </Button>
          <Button to="/my-trips/organizing">Cancel</Button>
        </div>
      </section>
    </div>
  );
}

export const ConfirmTrip = () => <OrganizerDecision kind="confirm" />;
export const CloseTrip = () => <OrganizerDecision kind="close" />;
