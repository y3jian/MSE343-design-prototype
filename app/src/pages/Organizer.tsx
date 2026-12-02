import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AppNav } from '../components/AppNav';
import { useToast } from '../components/Toast';
import { Button, PageHeading } from '../components/ui';
import { PEOPLE } from '../data/trips';
import { CABIN_TOTAL, money, useDerived, useStore, type OrganizerState } from '../state/store';
import './Organizer.css';
import { Icon } from '../components/Icon';

type RosterStatus = 'Going' | 'Interested' | 'Left' | 'Waitlisted';
const TONE_COLOR = { success: 'var(--success-text)', warn: 'var(--warn-text)', neutral: 'var(--muted)' } as const;

/** Why Finalize is locked, or null when it can go ahead (F17). */
function useFinalizeBlocker() {
  const { cabinIncreaseResolved, cabinAcceptances } = useDerived();
  if (cabinIncreaseResolved) return null;
  const waiting = cabinAcceptances.filter((a) => !a.accepted).map((a) => PEOPLE[a.id].name.split(' ')[0]);
  return `Waiting for ${waiting.join(' and ')} to accept the new $112.50 share — or offer Lucas’s place to Jules to bring everyone back to $90.`;
}

/** Simulates a participant answering a reminder, so the approval loop can be demoed end to end. */
function useAcceptAfterReminder() {
  const { set, notify } = useStore();
  const toast = useToast();
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (id: string) => {
    set((s) => ({ reminded: [...s.reminded, id] }));
    toast(`Reminder sent to ${PEOPLE[id].name}`);
    timer.current = window.setTimeout(() => {
      set((s) => ({ accepted: { ...s.accepted, [id]: true } }));
      notify('share-accepted', 'laurentians-cabin');
      toast(`${PEOPLE[id].name.split(' ')[0]} accepted the new share`);
    }, 2500);
  };
}

/* ---------------- 11 Organizer · Manage trip ---------------- */
export function ManageTrip() {
  const { state, set, notify } = useStore();
  const { statusLabel, statusTone, cabinConfirmed, cabinPerPerson, cabinAcceptances, cabinIncreaseResolved } = useDerived();
  const toast = useToast();
  const remind = useAcceptAfterReminder();
  const blocker = useFinalizeBlocker();
  const { state: navState } = useLocation() as { state?: { saved?: boolean } };
  const [email, setEmail] = useState('');

  const placesLeft = 5 - cabinConfirmed;
  const closed = state.organizerState === 'closed';
  const canOfferJules = !state.julesOffered && placesLeft > 0 && !closed;

  const offerJules = () => {
    set({ julesOffered: true });
    notify('spot-accepted', 'laurentians-cabin');
    toast(`Jules accepted · Shares are back to ${money(CABIN_TOTAL / (cabinConfirmed + 1))} each`);
  };

  const roster: { id: string; name: string; meta: string; status: RosterStatus }[] = [
    { id: 'sophia', name: 'Sophia Laurent', meta: 'You · Organizer', status: 'Going' },
    ...cabinAcceptances.map(({ id, accepted }) => ({
      id,
      name: PEOPLE[id].name,
      meta: state.julesOffered ? 'Share back to $90 · no answer needed' : accepted ? 'Accepted the $112.50 share' : state.reminded.includes(id) ? 'Reminder sent · hasn’t answered yet' : 'Hasn’t answered the new $112.50 share',
      status: 'Going' as RosterStatus,
    })),
    { id: 'jules', name: 'Jules Tremblay', meta: state.julesOffered ? 'Accepted Lucas’s place from the waitlist' : 'Waitlist #1 · Place not held', status: state.julesOffered ? 'Going' : 'Waitlisted' },
    { id: 'emma', name: 'Emma Chen', meta: state.reminded.includes('emma') ? 'Reminder sent · Waiting for reply' : 'Interested · Hasn’t joined', status: 'Interested' },
    { id: 'lucas', name: 'Lucas Martin', meta: 'Left the trip', status: 'Left' },
  ];
  const order: RosterStatus[] = ['Going', 'Waitlisted', 'Interested', 'Left'];
  const ordered = [...roster].sort((a, b) => order.indexOf(a.status) - order.indexOf(b.status));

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
      <PageHeading eyebrow="My trips / Organizing / Manage trip" title="Laurentians cabin weekend" lead="December 5–6, 2026 · Meet Roddick Gates, McGill, Fri 4:00 p.m." />
      <div className="stack gap-24">
        {navState?.saved && <div className="banner success">Changes saved · Everyone going has been notified.</div>}
        <div className="org-lifecycle">
          <div className="org-lifecycle-status">
            <p className="bold" style={{ fontSize: 18, color: TONE_COLOR[statusTone] }}>
              {statusLabel}
            </p>
            {state.organizerState === 'pending' && blocker && <p id="finalize-hint" className="caption">{blocker}</p>}
          </div>
          <div className="row gap-12 wrap">
            {state.organizerState === 'pending' &&
              (blocker ? (
                <button type="button" className="btn btn-primary" disabled aria-describedby="finalize-hint">
                  Finalize trip
                </button>
              ) : (
                <Button to="/organizer/laurentians/confirm">Finalize trip</Button>
              ))}
            {state.organizerState === 'confirmed' && (
              <Button variant="secondary" to="/organizer/laurentians/close">
                Close to new joins
              </Button>
            )}
            <Button variant="secondary" to="/organizer/laurentians/edit">
              Edit trip
            </Button>
          </div>
        </div>

        <div className="row items-start gap-20 responsive-row">
          <section className="card org-main" aria-labelledby="participants">
            <div className="row between gap-12 wrap">
              <p className="bold" style={{ fontSize: 23, lineHeight: 1.4 }}>
                {cabinConfirmed} of 5 going · Minimum 3 {cabinConfirmed >= 3 && <span className="tag tag-success"><Icon name="check" size={13} /> Minimum reached</span>}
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
            {ordered.map((p) => {
              const acceptance = cabinAcceptances.find((a) => a.id === p.id);
              const needsAnswer = acceptance && !acceptance.accepted && !state.julesOffered;
              return (
                <div key={p.id} className="org-row">
                  <div className="org-row-who">
                    <p className="bold" style={{ fontSize: 18 }}>
                      {p.name}
                    </p>
                    <p className={needsAnswer ? 'bold' : 'muted'} style={{ fontSize: 14, color: needsAnswer ? 'var(--warn-text)' : undefined }}>
                      {p.meta}
                    </p>
                  </div>
                  <div className="org-row-actions">
                    {needsAnswer && !state.reminded.includes(p.id) && (
                      <Button variant="secondary" className="btn-sm" onClick={() => remind(p.id)}>
                        Remind {p.name.split(' ')[0]}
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
                    <p className={`status org-status ${p.status === 'Going' ? '' : p.status === 'Waitlisted' ? 'warn' : 'neutral'}`}>{p.status}</p>
                  </div>
                </div>
              );
            })}
          </section>

          <aside className="stack gap-20 org-aside">
            <section className="card" style={{ padding: 28, lineHeight: 1.4 }} aria-labelledby="shared-cost">
              <h2 id="shared-cost" className="bold muted" style={{ fontSize: 14 }}>
                SHARE PER PERSON
              </h2>
              <p className="bold" style={{ fontSize: 30 }}>
                CAD {money(cabinPerPerson)}
              </p>
              <p className="body muted">
                ${CABIN_TOTAL} cabin &amp; car total ÷ {cabinConfirmed} people going
              </p>
              {state.julesOffered ? (
                <div className="banner success">Jules took Lucas’s place · Everyone is back to $90.</div>
              ) : (
                <>
                  <div className="banner warn">Lucas left · Shares would rise from $90 to $112.50</div>
                  <p style={{ fontSize: 16 }}>
                    The increase only applies once everyone going accepts it.{' '}
                    <strong>
                      {cabinAcceptances.filter((a) => a.accepted).length} of {cabinAcceptances.length} accepted
                    </strong>
                    {cabinIncreaseResolved ? '.' : '. Or keep everyone at $90 by filling the place:'}
                  </p>
                  {canOfferJules && (
                    <Button onClick={offerJules}>Offer the place to Jules (waitlist #1)</Button>
                  )}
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
                  <form className="row gap-8 wrap" onSubmit={invite} noValidate>
                    <input className="input grow" type="email" placeholder="name@mail.mcgill.ca" aria-label="Student email" value={email} onChange={(e) => setEmail(e.target.value)} style={{ fontSize: 16, padding: 12, minWidth: 180 }} />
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

/* ---------------- 11a Organizer · Edit trip ---------------- */
export function EditTrip() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: 'Laurentians cabin weekend',
    where: 'Laurentians, QC · December 5–6, 2026',
    cost: '$450',
    size: '3 / 5',
    meeting: 'Roddick Gates, McGill · Fri 4:00 p.m.',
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
        <div className="banner info">Changes are shared with everyone going. If the group total goes up, it only applies once each of them accepts the new share.</div>
        <div className="row gap-12 wrap">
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

/* ---------------- Finalize trip / Close trip ---------------- */
function OrganizerDecision({ kind }: { kind: 'confirm' | 'close' }) {
  const { set, notify } = useStore();
  const { cabinConfirmed, cabinPerPerson } = useDerived();
  const blocker = useFinalizeBlocker();
  const toast = useToast();
  const navigate = useNavigate();
  const finalize = kind === 'confirm';
  const next: OrganizerState = finalize ? 'confirmed' : 'closed';
  const blocked = finalize && !!blocker;

  return (
    <div className="page">
      <AppNav active="My trips" />
      <PageHeading
        eyebrow={`My trips / Organizing / ${finalize ? 'Finalize trip' : 'Close trip'}`}
        title={finalize ? 'Ready to finalize your trip?' : 'Close this trip to new joins?'}
        lead={finalize ? 'Finalizing is your decision as organizer. Participants have already confirmed their own places.' : 'Your group stays as it is; nobody new can join.'}
      />
      <section className="card" style={{ padding: 28, gap: 18 }}>
        <p className="bold" style={{ fontSize: 32, lineHeight: 1.4 }}>
          Laurentians cabin weekend
        </p>
        <p className="bold" style={{ fontSize: 20, lineHeight: 1.4 }}>
          You’re the organizer · December 5–6, 2026
        </p>
        <p style={{ fontSize: 20, lineHeight: 1.4 }}>{cabinConfirmed} people going · Minimum 3 reached · Maximum 5</p>
        <p className="bold" style={{ fontSize: 24, lineHeight: 1.4 }}>
          CAD ${CABIN_TOTAL} total ÷ {cabinConfirmed} people = CAD {money(cabinPerPerson)} each
        </p>
        {blocked && (
          <div className="banner warn" role="alert">
            <p className="bold grow">{blocker}</p>
          </div>
        )}
        <div className={`org-next${finalize ? ' success' : ''}`}>
          <p className="bold" style={{ fontSize: 22 }}>
            {finalize ? 'What happens when you finalize' : 'What happens when you close'}
          </p>
          <ul className="modal-list">
            {finalize ? (
              <>
                <li>The trip changes from Pending to Finalized and everyone going is notified.</li>
                <li>It stays in Organizing and also appears under Confirmed with your organizer role.</li>
                <li>No payment is collected — the group settles costs directly.</li>
              </>
            ) : (
              <>
                <li>The trip moves to Closed and new students can no longer join or waitlist.</li>
                <li>Your group, chat and agreed shares stay unchanged.</li>
                <li>This does not cancel the trip or remove anyone.</li>
              </>
            )}
          </ul>
        </div>
        <div className="row gap-12 wrap">
          {blocked ? (
            <Button to="/organizer/laurentians">Resolve in Manage trip</Button>
          ) : (
            <Button
              onClick={() => {
                set({ organizerState: next, filter: 'all' });
                notify(finalize ? 'organizer-confirmed' : 'organizer-closed', 'laurentians-cabin');
                toast(finalize ? 'Trip finalized · The group has been notified' : 'Trip closed to new joins');
                navigate('/my-trips/organizing');
              }}
            >
              {finalize ? 'Finalize trip' : 'Close trip'}
            </Button>
          )}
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
