import type { ReactNode } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { AppNav } from '../components/AppNav';
import { useToast } from '../components/Toast';
import { Button, PageHeading, TextLink } from '../components/ui';
import { useDerived, useStore, type TripDraft } from '../state/store';
import './CreateTrip.css';

const STEPS = [
  { slug: 'destination', label: 'Destination' },
  { slug: 'itinerary', label: 'Itinerary' },
  { slug: 'costs', label: 'Costs' },
  { slug: 'participants', label: 'Participants' },
  { slug: 'review', label: 'Review' },
] as const;
type Slug = (typeof STEPS)[number]['slug'];

const HEADINGS: Record<Slug, { eyebrow: string; title: string; lead: string }> = {
  destination: { eyebrow: '', title: 'Where are we heading?', lead: 'Start with a destination and dates. You can refine the details before publishing.' },
  itinerary: { eyebrow: '', title: 'Make a plan worth sharing', lead: 'Give your companions a simple outline of the day.' },
  costs: { eyebrow: '', title: 'A clear budget, no surprises', lead: 'Add the full group estimate. Your per-person share updates with group size.' },
  participants: { eyebrow: '', title: 'Find your travel crew', lead: 'Set the group size and a deadline to confirm.' },
  review: { eyebrow: '', title: 'One last look before you go live', lead: 'Check the details your fellow students will see.' },
};

/* ---------- small field helpers bound to the draft ---------- */
function useDraft() {
  const { state, set } = useStore();
  const update = (patch: Partial<TripDraft>) => set((s) => ({ draft: { ...s.draft, ...patch } }));
  return { draft: state.draft, update };
}

function TextField({ label, value, onChange, className = '' }: { label: string; value: string; onChange: (v: string) => void; className?: string }) {
  return (
    <label className={`field ${className}`}>
      <span className="label">{label}</span>
      <input className="input" value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

function MoneyField({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <label className="field grow">
      <span className="label">{label}</span>
      <span className="money-input">
        <span aria-hidden="true">$</span>
        <input className="input" inputMode="numeric" value={value} onChange={(e) => onChange(Math.max(0, Number(e.target.value.replace(/\D/g, '')) || 0))} />
      </span>
    </label>
  );
}

/* ---------- shared wizard shell ---------- */
function Shell({ step, children, aside }: { step: Slug; children: ReactNode; aside: ReactNode }) {
  const idx = STEPS.findIndex((s) => s.slug === step);
  const { draft } = useDraft();
  const h = HEADINGS[step];
  return (
    <div className="page">
      <AppNav active="Find trips" />
      <PageHeading eyebrow={`My trips / Create a trip · Step ${idx + 1} of 5`} title={h.title} lead={h.lead} />
      <div className="stack gap-24">
        <ol className="wizard-progress" aria-label="Create trip steps">
          {STEPS.map((s, i) => (
            <li key={s.slug}>
              <Link to={`/create/${s.slug}`} className={`wizard-step${i === idx ? ' active' : ''}${i < idx ? ' done' : ''}`} aria-current={i === idx ? 'step' : undefined}>
                {i < idx ? '✓' : i + 1}&nbsp;&nbsp;{s.label}
              </Link>
            </li>
          ))}
        </ol>
        <div className="row items-start gap-20 responsive-row">
          <section className="card" style={{ width: 820 }}>
            {children}
          </section>
          <aside className="card" style={{ width: 516, lineHeight: 1.4 }}>
            <p className="h2">Your {draft.destination.split(',')[0] || 'new'} day trip</p>
            <p className="lead">{draft.departure} · 1 day</p>
            <div style={{ fontSize: 18 }}>
              <p>Depart McGill · 8:00 a.m.</p>
              <p>Back in Montreal · 9:00 p.m.</p>
            </div>
            <p className="bold" style={{ fontSize: 18 }}>
              {draft.experience.replace(/ & /g, ' · ').replace(/\b\w/g, (c) => c.toUpperCase())} · Small group
            </p>
            <p className="label" style={{ color: 'var(--success-text)' }}>
              Draft · Only you can see this
            </p>
            {aside}
            <SaveAndExit />
          </aside>
        </div>
      </div>
    </div>
  );
}

function SaveAndExit() {
  return (
    <TextLink to="/my-trips/organizing">
      <span style={{ fontSize: 17 }}>Save &amp; exit</span>
    </TextLink>
  );
}

function StepActions({ back, next, nextLabel = 'Continue', onNext, blocked }: { back?: { to: string; label: string }; next?: string; nextLabel?: string; onNext?: () => void; blocked?: string }) {
  const navigate = useNavigate();
  return (
    <div className="stack gap-8">
      <div className="row gap-12 wrap">
        {back && (
          <Button variant="secondary" to={back.to}>
            ← {back.label}
          </Button>
        )}
        <Button disabled={!!blocked} aria-describedby={blocked ? 'step-blocked' : undefined} onClick={() => (onNext ? onNext() : next && navigate(next))}>
          {nextLabel}
        </Button>
      </div>
      {blocked && (
        <p id="step-blocked" className="caption" style={{ color: 'var(--danger-text)' }}>
          {blocked}
        </p>
      )}
    </div>
  );
}

/* ---------------- 10a Destination ---------------- */
function StepDestination() {
  const { draft, update } = useDraft();
  return (
    <Shell step="destination" aside={null}>
      <h2 className="h2">Step 1 · Destination &amp; dates</h2>
      <TextField label="Trip title" value={draft.title} onChange={(v) => update({ title: v })} />
      <TextField label="Destination" value={draft.destination} onChange={(v) => update({ destination: v })} />
      <div className="row items-start gap-20">
        <TextField className="grow" label="Departure" value={draft.departure} onChange={(v) => update({ departure: v })} />
        <TextField className="grow" label="Return" value={draft.returnDate} onChange={(v) => update({ returnDate: v })} />
      </div>
      <TextField label="Experience type" value={draft.experience} onChange={(v) => update({ experience: v })} />
      <TextField label="Meeting point" value={draft.meetingPoint} onChange={(v) => update({ meetingPoint: v })} />
      <StepActions next="/create/itinerary" blocked={!draft.title.trim() || !draft.destination.trim() || !draft.departure.trim() ? 'Add a trip title, destination and departure date to continue.' : undefined} />
    </Shell>
  );
}

/* ---------------- 10b Itinerary ---------------- */
function StepItinerary() {
  const { draft, update } = useDraft();
  const setActivity = (i: number, patch: Partial<TripDraft['activities'][number]>) =>
    update({ activities: draft.activities.map((a, j) => (j === i ? { ...a, ...patch } : a)) });

  return (
    <Shell
      step="itinerary"
      aside={
        <>
          <p className="bold" style={{ fontSize: 22 }}>
            Keep it flexible
          </p>
          <p className="muted" style={{ fontSize: 17 }}>
            Give the group a shared plan. Final pickup details can be pinned in your trip chat.
          </p>
        </>
      }
    >
      <h2 className="h2">Step 2 · Itinerary</h2>
      {draft.activities.map((a, i) => (
        <div key={i} className="itin-row">
          <input className="itin-time" aria-label="Time" value={a.time} onChange={(e) => setActivity(i, { time: e.target.value })} />
          <div className="stack gap-4 grow">
            <input className="itin-title" aria-label="Activity" value={a.title} placeholder="Activity" onChange={(e) => setActivity(i, { title: e.target.value })} />
            <input className="itin-note" aria-label="Details" value={a.note} placeholder="Details" onChange={(e) => setActivity(i, { note: e.target.value })} />
          </div>
          {draft.activities.length > 1 && (
            <button type="button" className="itin-remove" aria-label={`Remove ${a.title || 'activity'}`} onClick={() => update({ activities: draft.activities.filter((_, j) => j !== i) })}>
              ×
            </button>
          )}
        </div>
      ))}
      <TextLink onClick={() => update({ activities: [...draft.activities, { time: '', title: '', note: '' }] })}>
        <span style={{ fontSize: 17 }}>+ Add an activity</span>
      </TextLink>
      <StepActions back={{ to: '/create/destination', label: 'Back to Destination' }} next="/create/costs" />
    </Shell>
  );
}

/* ---------------- 10c Costs ---------------- */
function StepCosts() {
  const { draft, update } = useDraft();
  const { set } = useStore();
  const { groupTotal, travelers, shareAt } = useDerived();

  return (
    <Shell
      step="costs"
      aside={
        <>
          <p className="bold" style={{ fontSize: 23 }}>
            A transparent split
          </p>
          <div style={{ fontSize: 20 }}>
            {Array.from({ length: draft.max - draft.min + 1 }, (_, i) => draft.min + i).map((n) => (
              <p key={n}>
                {n} participants → ${shareAt(n)} each
              </p>
            ))}
          </div>
          <p className="body muted">Only confirmed participants count toward the split.</p>
        </>
      }
    >
      <h2 className="h2">Step 3 · Full group cost</h2>
      <div className="row items-start gap-20 responsive-row">
        <MoneyField label="Transport · CAD" value={draft.transport} onChange={(v) => update({ transport: v })} />
        <MoneyField label="Food · CAD" value={draft.food} onChange={(v) => update({ food: v })} />
        <MoneyField label="Activities · CAD" value={draft.activityCost} onChange={(v) => update({ activityCost: v })} />
      </div>
      <div className="stack gap-20" style={{ background: 'var(--surface-subtle)', borderRadius: 16, padding: 24, lineHeight: 1.4 }}>
        <p className="bold" style={{ fontSize: 36 }}>
          CAD ${groupTotal} total
        </p>
        <p className="muted" style={{ fontSize: 17 }}>
          ${draft.transport} transport + ${draft.food} food + ${draft.activityCost} activities
        </p>
      </div>
      <div className="field">
        <span className="label">Estimated participants · Includes you</span>
        <p className="input" aria-live="polite">
          {travelers}
        </p>
      </div>
      <div className="row gap-16">
        <Button variant="neutral" disabled={travelers <= draft.min} onClick={() => set({ travelers: Math.max(draft.min, travelers - 1) })}>
          − Traveler
        </Button>
        <Button variant="neutral" disabled={travelers >= draft.max} onClick={() => set({ travelers: Math.min(draft.max, travelers + 1) })}>
          + Traveler
        </Button>
        <p className="bold" style={{ fontSize: 20 }}>
          = CAD ${shareAt(travelers)} / person
        </p>
      </div>
      <p className="muted" style={{ fontSize: 17 }}>
        Group total ÷ estimated participants. Change the group size to update your share.
      </p>
      <p className="body muted">Costs may change as the confirmed group changes. No payment is collected here.</p>
      <StepActions back={{ to: '/create/itinerary', label: 'Back to Itinerary' }} next="/create/participants" blocked={groupTotal <= 0 ? 'Enter at least one cost so everyone can see their share.' : undefined} />
    </Shell>
  );
}

/* ---------------- 10d Participants ---------------- */
function StepParticipants() {
  const { draft, update } = useDraft();
  const { groupTotal, shareAt } = useDerived();
  const clampInt = (v: string, lo: number, hi: number) => Math.min(hi, Math.max(lo, Number(v.replace(/\D/g, '')) || lo));
  return (
    <Shell
      step="participants"
      aside={
        <>
          <p className="bold" style={{ fontSize: 23 }}>
            Estimated share
          </p>
          <p className="bold" style={{ fontSize: 28 }}>
            CAD ${shareAt(draft.max)}–${shareAt(draft.min)} / person
          </p>
          <p className="muted" style={{ fontSize: 17 }}>
            Based on {draft.min}–{draft.max} confirmed participants and CAD ${groupTotal} total.
          </p>
        </>
      }
    >
      <h2 className="h2">Step 4 · Group size</h2>
      <div className="row items-start gap-20">
        <label className="field grow">
          <span className="label">Minimum participants</span>
          <input className="input" type="number" min={2} max={draft.max} value={draft.min} onChange={(e) => update({ min: clampInt(e.target.value, 2, draft.max) })} />
        </label>
        <label className="field grow">
          <span className="label">Maximum participants</span>
          <input className="input" type="number" min={draft.min} max={12} value={draft.max} onChange={(e) => update({ max: clampInt(e.target.value, draft.min, 12) })} />
        </label>
      </div>
      <p className="body muted">The organizer is included in both limits.</p>
      <TextField label="Confirmation deadline" value={draft.deadline} onChange={(v) => update({ deadline: v })} />
      <div className="field">
        <span className="label">When the trip is full</span>
        <label className="input row gap-12" style={{ cursor: 'pointer' }}>
          <input type="checkbox" checked={draft.waitlist} onChange={(e) => update({ waitlist: e.target.checked })} style={{ width: 20, height: 20, accentColor: 'var(--ink)' }} />
          Enable waitlist
        </label>
      </div>
      <StepActions back={{ to: '/create/costs', label: 'Back to Costs' }} next="/create/review" blocked={!draft.deadline.trim() ? 'Set a confirmation deadline so you know who is coming before you book.' : undefined} />
    </Shell>
  );
}

/* ---------------- 10e Review ---------------- */
function StepReview() {
  const { draft } = useDraft();
  const { state, set, notify } = useStore();
  const { groupTotal, perPersonDisplay } = useDerived();
  const navigate = useNavigate();
  const toast = useToast();
  const city = draft.destination.split(',').slice(0, 2).join(',').replace('Ontario', 'ON');

  return (
    <Shell
      step="review"
      aside={
        <>
          <p className="bold" style={{ fontSize: 24 }}>
            Ready for your campus community
          </p>
          <p className="lead">Visible to verified university students. Your trip chat opens once companions confirm.</p>
        </>
      }
    >
      <h2 className="bold" style={{ fontSize: 30, lineHeight: 1.4 }}>
        Review · {draft.title}
      </h2>
      <ReviewBlock title="Destination & dates" edit="/create/destination">
        <p>
          {city} · {draft.departure}
        </p>
        <p>McGill 8:00 a.m. → Montreal 9:00 p.m.</p>
      </ReviewBlock>
      <ReviewBlock title="Your day together" edit="/create/itinerary">
        <p className="muted">{draft.activities.map((a) => a.title).filter(Boolean).join(' → ')}</p>
      </ReviewBlock>
      <ReviewBlock title="Full group estimate" edit="/create/costs">
        <p>
          CAD ${groupTotal} total · Transport ${draft.transport} · Food ${draft.food} · Activities ${draft.activityCost}
        </p>
        <p className="bold" style={{ fontSize: 22 }}>
          {perPersonDisplay}
        </p>
      </ReviewBlock>
      <ReviewBlock title="Group & confirmation" edit="/create/participants">
        <p>
          Minimum {draft.min} · Maximum {draft.max}, including you
        </p>
        <p>
          Confirm by {draft.deadline.split(' ·')[0].replace(', 2026', '')} · {draft.waitlist ? 'Waitlist enabled' : 'No waitlist'}
        </p>
      </ReviewBlock>
      <p className="small muted">By publishing, you agree to keep estimates up to date and notify confirmed travelers of any changes.</p>
      <StepActions
        back={{ to: '/create/participants', label: 'Back to Participants' }}
        nextLabel={state.published ? 'Save changes' : 'Publish trip'}
        onNext={() => {
          if (state.published) toast('Changes saved · Interested students will see the update');
          else notify('published');
          set({ published: true, filter: 'all' });
          navigate('/my-trips/organizing');
        }}
      />
    </Shell>
  );
}

function ReviewBlock({ title, edit, children }: { title: string; edit: string; children: ReactNode }) {
  return (
    <div className="stack gap-8" style={{ fontSize: 18, lineHeight: 1.4 }}>
      <div className="row gap-12">
        <p className="h4">{title}</p>
        <Link to={edit} className="link" style={{ fontSize: 14 }}>
          Edit
        </Link>
      </div>
      {children}
    </div>
  );
}

/* ---------------- router entry: /create/:step ---------------- */
export function CreateTrip() {
  const { step } = useParams();
  switch (step as Slug) {
    case 'destination':
      return <StepDestination />;
    case 'itinerary':
      return <StepItinerary />;
    case 'costs':
      return <StepCosts />;
    case 'participants':
      return <StepParticipants />;
    case 'review':
      return <StepReview />;
    default:
      return <Navigate to="/create/destination" replace />;
  }
}
