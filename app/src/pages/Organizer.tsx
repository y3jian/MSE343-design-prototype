import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AppNav } from '../components/AppNav';
import { useToast } from '../components/Toast';
import { Button, PageHeading } from '../components/ui';
import { CABIN_TOTAL, money, useDerived, useStore, type OrganizerState } from '../state/store';
import './Organizer.css';

type RosterStatus = 'Confirmed' | 'Interested' | 'Left' | 'Waitlisted';
const TONE_COLOR = { success: 'var(--success-text)', warn: 'var(--warn-text)', neutral: 'var(--muted)' } as const;

/* ---------------- 11 Organizer · Manage trip (4002:426) ---------------- */
export function ManageTrip() {
  const { state, set, notify } = useStore();
  const { statusLabel, statusTone, cabinConfirmed, cabinPerPerson } = useDerived();
  const toast = useToast();
  const { state: navState } = useLocation() as { state?: { saved?: boolean } };
  const [email, setEmail] = useState('');

  const roster: { id: string; name: string; meta: string; status: RosterStatus }[] = [
    { id: 'sophia', name: 'Sophia Laurent', meta: 'You · Organizer', status: 'Confirmed' },
    { id: 'noah', name: 'Noah Patel', meta: 'McGill · Undergraduate', status: 'Confirmed' },
    { id: 'mei', name: 'Mei Lin', meta: 'McGill · Exchange student', status: 'Confirmed' },
    { id: 'amelie', name: 'Amélie Roy', meta: 'McGill · MA History', status: 'Confirmed' },
    { id: 'jules', name: 'Jules Tremblay', meta: state.julesOffered ? 'Accepted the open place · Joined from waitlist' : 'Waitlist #1 · Place not held', status: state.julesOffered ? 'Confirmed' : 'Waitlisted' },
    { id: 'emma', name: 'Emma Chen', meta: state.reminded.includes('emma') ? 'Reminder sent · Waiting for reply' : 'Interested · Hasn’t confirmed', status: 'Interested' },
    { id: 'lucas', name: 'Lucas Martin', meta: 'Left the trip · Cost recalculated', status: 'Left' },
  ];
  const ordered = [...roster].sort((a, b) => ['Confirmed', 'Waitlisted', 'Interested', 'Left'].indexOf(a.status) - ['Confirmed', 'Waitlisted', 'Interested', 'Left'].indexOf(b.status));
  const placesLeft = 5 - cabinConfirmed;
  const closed = state.organizerState === 'closed';

  const invite = (e: FormEvent) => {
    e.preventDefault();
    if (!/^[^@\s]+@(mail\.)?mcgill\.ca$/i.test(email.trim())) {
      toast('Use a McGill email address (…@mail.mcgill.ca)');
      return;
    }
    toast(`Invite sent to ${email.trim()}`);
    setEmail('');
  };

  return (
    <div className="page">
      <AppNav active="My trips" />
      <PageHeading eyebrow="My trips / Organizing / Manage trip" title="Laurentians cabin weekend" lead="December 5–6, 2026 · Keep your group, capacity and shared costs in sync." />
      <div className="stack gap-24">
        {navState?.saved && <div className="banner success">✓ Changes saved · Confirmed travelers have been notified.</div>}
        <div className="org-lifecycle">
          <p className="bold grow" style={{ fontSize: 18, color: TONE_COLOR[statusTone] }}>
            {statusLabel}
          </p>
          {state.organizerState === 'pending' && <Button to="/organizer/laurentians/confirm">Confirm trip</Button>}
          {state.organizerState === 'confirmed' && <Button variant="secondary" to="/organizer/laurentians/close">Close to new joins</Button>}
          <Button variant="secondary" to="/organizer/laurentians/edit">
            Edit trip
          </Button>
        </div>

        <div className="row items-start gap-20 responsive-row">
          <section className="card" style={{ width: 860, padding: 28 }} aria-labelledby="participants">
            <div className="row between gap-12 wrap">
              <p className="bold" style={{ fontSize: 23, lineHeight: 1.4 }}>
                {cabinConfirmed} / 5 confirmed · Minimum 3 {cabinConfirmed >= 3 && <span className="tag tag-success">✓ Minimum reached</span>}
              </p>
              <p className="muted bold">{placesLeft ? `${placesLeft} place open` : 'Full'}</p>
            </div>
            <div className="org-capacity" role="img" aria-label={`${cabinConfirmed} of 5 places filled`}>
              {[1, 2, 3, 4, 5].map((n) => (
                <span key={n} className={n <= cabinConfirmed ? 'filled' : ''} />
              ))}
            </div>
            <h2 id="participants" className="bold" style={{ fontSize: 24, lineHeight: 1.4 }}>
              Participants
            </h2>
            {ordered.map((p) => (
              <div key={p.id} className="org-row">
                <div className="stack grow" style={{ gap: 2, lineHeight: 1.4 }}>
                  <p className="bold" style={{ fontSize: 18 }}>
                    {p.name}
                  </p>
                  <p className="muted" style={{ fontSize: 14 }}>
                    {p.meta}
                  </p>
                </div>
                {p.id === 'jules' && !state.julesOffered && placesLeft > 0 && !closed && (
                  <Button
                    variant="secondary"
                    className="btn-sm"
                    onClick={() => {
                      set({ julesOffered: true });
                      notify('spot-accepted', 'laurentians-cabin');
                      toast(`Jules accepted · Cost is now ${money(CABIN_TOTAL / (cabinConfirmed + 1))} each`);
                    }}
                  >
                    Offer open place
                  </Button>
                )}
                {p.id === 'emma' && !state.reminded.includes('emma') && (
                  <Button
                    variant="secondary"
                    className="btn-sm"
                    onClick={() => {
                      set((s) => ({ reminded: [...s.reminded, 'emma'] }));
                      toast('Reminder sent to Emma Chen');
                    }}
                  >
                    Remind Emma
                  </Button>
                )}
                <p className={`status org-status ${p.status === 'Confirmed' ? '' : p.status === 'Waitlisted' ? 'warn' : 'neutral'}`}>{p.status}</p>
              </div>
            ))}
          </section>

          <aside className="stack gap-20" style={{ width: 476, flex: 'none' }}>
            <section className="card" style={{ padding: 28, lineHeight: 1.4 }} aria-labelledby="shared-cost">
              <h2 id="shared-cost" className="bold muted" style={{ fontSize: 14 }}>
                SHARED COST
              </h2>
              <p className="bold" style={{ fontSize: 30 }}>
                CAD {money(cabinPerPerson)} / person
              </p>
              <p className="body muted">
                ${CABIN_TOTAL} cabin & car total ÷ {cabinConfirmed} confirmed participants
              </p>
              {state.julesOffered ? (
                <div className="banner success">✓ Jules joined from the waitlist · Everyone’s share dropped back to $90.</div>
              ) : (
                <>
                  <div className="banner warn">Lucas left · Cost went from $90 to $112.50 each</div>
                  <p style={{ fontSize: 16 }}>Offer the open place to Jules (waitlist #1) to bring everyone back to $90.</p>
                </>
              )}
              <Button variant="secondary" to="/messages/laurentians-cabin">
                Message the group
              </Button>
            </section>

            <section className="card" style={{ padding: 28 }} aria-labelledby="invite">
              <h2 id="invite" className="h4">
                Invite students
              </h2>
              {closed ? (
                <p className="caption">This trip is closed to new joins, so invites are turned off.</p>
              ) : (
                <>
                  <form className="row gap-8" onSubmit={invite} noValidate>
                    <input className="input grow" type="email" placeholder="name@mail.mcgill.ca" aria-label="Student email" value={email} onChange={(e) => setEmail(e.target.value)} style={{ fontSize: 16, padding: 12 }} />
                    <button type="submit" className="btn btn-primary btn-sm">
                      Send invite
                    </button>
                  </form>
                  <Button
                    variant="neutral"
                    onClick={() => {
                      navigator.clipboard?.writeText('https://travelbuddy.app/t/laurentians-cabin').catch(() => {});
                      toast('Invite link copied');
                    }}
                  >
                    Copy invite link
                  </Button>
                  <p className="caption">Only verified university students can open the link.</p>
                </>
              )}
            </section>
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
      <PageHeading eyebrow="My trips / Organizing / Edit trip" title="Keep your trip up to date" lead="Update your plan and make changes clear to the whole group." />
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
            <input className="input" value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
          </label>
        ))}
        <div className="banner info">Changes to dates or costs are shared with confirmed travelers. A higher cost needs their reconfirmation.</div>
        <div className="row gap-12">
          <button type="submit" className="btn btn-primary">
            Save &amp; notify group
          </button>
          <Button variant="secondary" to="/organizer/laurentians">
            Discard changes
          </Button>
        </div>
      </form>
    </div>
  );
}

/* ---------------- 09f Confirm trip (4013:421) / 09g Close trip (4013:492) ---------------- */
function OrganizerDecision({ kind }: { kind: 'confirm' | 'close' }) {
  const { set, notify } = useStore();
  const { cabinConfirmed, cabinPerPerson } = useDerived();
  const toast = useToast();
  const navigate = useNavigate();
  const confirm = kind === 'confirm';
  const next: OrganizerState = confirm ? 'confirmed' : 'closed';

  return (
    <div className="page">
      <AppNav active="My trips" />
      <PageHeading
        eyebrow={`My trips / Organizing / ${confirm ? 'Confirm trip' : 'Close trip'}`}
        title={confirm ? 'Ready to confirm your trip?' : 'Close this trip to new joins?'}
        lead={confirm ? 'Confirming the trip is your decision as organizer — not the same as a participant confirming a place.' : 'Your group stays as it is; nobody new can join.'}
      />
      <section className="card" style={{ padding: 28, gap: 18 }}>
        <p className="bold" style={{ fontSize: 32, lineHeight: 1.4 }}>
          Laurentians cabin weekend
        </p>
        <p className="bold" style={{ fontSize: 20, lineHeight: 1.4 }}>
          You’re the organizer · December 5–6, 2026
        </p>
        <p style={{ fontSize: 20, lineHeight: 1.4 }}>
          {cabinConfirmed} confirmed participants · Minimum 3 reached · Maximum 5
        </p>
        <p className="bold" style={{ fontSize: 24, lineHeight: 1.4 }}>
          CAD ${CABIN_TOTAL} total ÷ {cabinConfirmed} participants = CAD {money(cabinPerPerson)} each
        </p>
        <div className={`org-next${confirm ? ' success' : ''}`}>
          <p className="bold" style={{ fontSize: 22 }}>
            {confirm ? 'What happens when you confirm' : 'What happens when you close'}
          </p>
          <ul className="modal-list">
            {confirm ? (
              <>
                <li>The trip changes from Pending to Confirmed and everyone is notified.</li>
                <li>It stays in Organizing and also appears under Confirmed with your organizer role.</li>
                <li>No payment is collected — the group settles costs directly.</li>
              </>
            ) : (
              <>
                <li>The trip moves to Closed and new students can no longer join or waitlist.</li>
                <li>Your group, chat and agreed estimate stay unchanged.</li>
                <li>This does not cancel the trip or remove anyone.</li>
              </>
            )}
          </ul>
        </div>
        <div className="row gap-12">
          <Button
            onClick={() => {
              set({ organizerState: next, filter: 'all' });
              notify(confirm ? 'organizer-confirmed' : 'organizer-closed', 'laurentians-cabin');
              toast(confirm ? 'Trip confirmed · The group has been notified' : 'Trip closed to new joins');
              navigate('/my-trips/organizing');
            }}
          >
            {confirm ? 'Confirm trip' : 'Close trip'}
          </Button>
          <Button variant="secondary" to="/organizer/laurentians">
            Cancel
          </Button>
        </div>
      </section>
    </div>
  );
}

export const ConfirmTrip = () => <OrganizerDecision kind="confirm" />;
export const CloseTrip = () => <OrganizerDecision kind="close" />;
