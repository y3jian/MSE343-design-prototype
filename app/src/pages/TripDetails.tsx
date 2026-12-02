import { useState, type ReactNode } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { AppNav } from '../components/AppNav';
import { Modal } from '../components/Modal';
import { useToast } from '../components/Toast';
import { Icon } from '../components/Icon';
import { Avatar, Button, PageHeading } from '../components/ui';
import { ME, PEOPLE, TRIPS, type Person } from '../data/trips';
import { lineShare, money, useStore, useTrip, useTripActions, type TripView } from '../state/store';
import info from '../assets/info.svg';
import chevron from '../assets/chevron-down.svg';
import circleCheck from '../assets/circle-check.svg';
import genericAvatar from '../assets/generic-avatar.svg';
import './TripDetails.css';

const first = (p: Person) => p.name.split(' ')[0];

/** The rule behind every share shown in the app (F2/F3). Shown wherever a price is committed to. */
export const SHARE_RULE = 'If the group total ever goes up, nothing changes for you until you accept the new share — or you can leave.';

/* ---------- shared bits ---------- */
function Badge({ tone = 'neutral', children }: { tone?: 'neutral' | 'success'; children: ReactNode }) {
  return <span className={`td-badge${tone === 'success' ? ' success' : ''}`}>{children}</span>;
}

function PersonRow({ person, role }: { person: Person; role?: string }) {
  return (
    <Link to={`/people/${person.id}`} className="td-person">
      <Avatar initials={person.initial} />
      <span className="stack gap-4 grow" style={{ lineHeight: 1.35 }}>
        <span className="bold" style={{ fontSize: 17 }}>
          {person.name}
        </span>
        <span className="muted" style={{ fontSize: 14 }}>
          {role ? `${role} · ` : ''}
          {person.program}
          {person.exchange && !/exchange/i.test(person.program) ? ' · Exchange' : ''}
        </span>
      </span>
      <Badge>
        <Icon name="verified" size={14} /> Verified
      </Badge>
      <Icon name="arrowRight" size={16} className="td-chevron" />
    </Link>
  );
}

/** Full-bleed destination photograph that carries the page title (photo-led). */
function Hero({ view, title, subtitle, badge, top, isPageTitle, large }: { view: TripView; title: string; subtitle: string; badge?: ReactNode; top?: ReactNode; isPageTitle?: boolean; large?: boolean }) {
  const { trip } = view;
  const Title = isPageTitle ? 'h1' : 'p';
  return (
    <div className={`td-hero${large ? ' td-hero-lg' : ''}`} style={{ background: trip.tone }}>
      {trip.image && <img src={trip.image} alt={`${trip.destination}`} />}
      {top && <div className="td-hero-top">{top}</div>}
      <div className="td-hero-content">
        {badge}
        <Title className="td-hero-title">{title}</Title>
        <p className="bold td-hero-sub">{subtitle}</p>
      </div>
    </div>
  );
}

/** Primary action for the trip, shared by the sidebar and the mobile sticky bar. */
function useTripCta(view: TripView, open: (m: 'join' | 'leave' | 'waitlist') => void) {
  const actions = useTripActions();
  const toast = useToast();
  const { trip, status, full } = view;
  if (status === 'confirmed') return { kind: 'chat' as const, label: 'Open trip chat', to: `/messages/${trip.id}` };
  if (status === 'waitlisted')
    return {
      kind: 'leave-waitlist' as const,
      label: 'Leave waitlist',
      onClick: () => {
        actions.leaveWaitlist(trip.id);
        toast('You left the waitlist. The trip is still saved as interested.');
      },
    };
  if (full) return { kind: 'waitlist' as const, label: 'Join waitlist', onClick: () => open('waitlist') };
  return { kind: 'join' as const, label: 'Join trip', onClick: () => open('join') };
}

/* ---------------- Trip details — one template for every trip ---------------- */
export function TripPage() {
  const { id } = useParams();
  const view = useTrip(id);
  const { state, toggle } = useStore();
  const actions = useTripActions();
  const toast = useToast();
  const navigate = useNavigate();
  const [modal, setModal] = useState<'join' | 'leave' | 'waitlist' | null>(null);
  const cta = useTripCta(view ?? ({} as TripView), setModal);

  if (!view) return <Navigate to="/search" replace />;
  const { trip, status, confirmed, spotsLeft, full, perPerson, groupTotal, currentShare, shareAtMax, splitBy } = view;
  const organizer = PEOPLE[trip.organizerId];
  const members = trip.memberIds.filter((m) => m !== trip.organizerId).map((m) => PEOPLE[m]);
  const costsOpen = !!state.expanded[`costs/${trip.id}`];
  const underBudget = ME.budgetMax - perPerson;
  const isGoing = status === 'confirmed';
  const canSave = status === undefined || status === 'interested' || status === 'declined';

  const ctaButton = (className = 'btn-plan') =>
    cta.kind === 'chat' ? (
      <Button className={className} to={cta.to}>
        {cta.label}
      </Button>
    ) : (
      <Button className={className} variant={cta.kind === 'leave-waitlist' ? 'secondary' : 'primary'} onClick={cta.onClick}>
        {cta.label}
      </Button>
    );

  return (
    <div className="page td-page" style={{ gap: 24 }}>
      <AppNav active="Find trips" />

      <Hero
        view={view}
        large
        isPageTitle
        title={trip.title}
        subtitle={`${trip.destination} · ${trip.dateLabel} · Meet ${trip.meet.place}, ${trip.meet.time}`}
        badge={
          <span className="td-hero-badges">
            <Badge>{full ? `Full · ${trip.waitlistAhead + (status === 'waitlisted' ? 1 : 0)} on waitlist` : `${spotsLeft} ${spotsLeft === 1 ? 'place' : 'places'} open`}</Badge>
            <Badge>
              <Icon name="users" size={14} /> {confirmed} of {trip.max} going
            </Badge>
          </span>
        }
        top={
          <>
            <nav aria-label="Breadcrumb" className="crumbs crumbs-on-photo">
              <ol>
                <li>
                  <Link to="/home">Find trips</Link>
                </li>
                <li>
                  <span aria-current="page">{trip.city}</span>
                </li>
              </ol>
            </nav>
            {canSave && (
              <button
                type="button"
                className="td-save"
                aria-pressed={status === 'interested'}
                onClick={() => {
                  if (status === 'interested') {
                    actions.unsave(trip.id);
                    toast('Removed from Interested', { label: 'Undo', onClick: () => actions.restore(trip.id, 'interested') });
                  } else {
                    actions.save(trip.id);
                    toast('Saved to My trips · Interested. No place is held.');
                  }
                }}
              >
                <Icon name="star" size={16} filled={status === 'interested'} />
                {status === 'interested' ? 'Saved as interested' : 'Save as interested'}
              </button>
            )}
          </>
        }
      />

      {status === 'confirmed' && (
        <div className="banner success" role="status">
          <img src={circleCheck} width={20} height={20} alt="" />
          <p className="bold grow">
            You’re going · participant {confirmed} of {trip.max}. Meet at {trip.meet.place}, {trip.meet.time}.
          </p>
        </div>
      )}
      {status === 'interested' && (
        <div className="banner info" role="status">
          <p className="bold grow">
            {full
              ? 'Saved as interested · this trip is full. Join the waitlist to be offered the next place that opens.'
              : 'Saved as interested · no place is held. Join the trip to confirm your place and unlock the chat.'}
          </p>
        </div>
      )}
      {status === 'declined' && (
        <div className="banner info" role="status">
          <p className="bold grow">You left this trip, so it’s listed under My trips · Declined. You can rejoin while places remain.</p>
        </div>
      )}
      {status === 'waitlisted' && (
        <div className="banner warn" role="status">
          <p className="bold grow">You’re #{view.waitlistPosition} on the waitlist. We’ll notify you if a place opens. You’re not in the cost split yet.</p>
        </div>
      )}


      <div className="row items-start gap-32 responsive-row">
        <div className="stack gap-24 grow">
          <section className="td-card" aria-labelledby="whos-going">
            <h2 id="whos-going" className="td-card-title">
              Who's going
            </h2>
            <PersonRow person={organizer} role="Organizer" />
            <div className="row gap-12 wrap">
              <Badge tone="success">
                {confirmed} of {trip.max} going
              </Badge>
              <Badge>Minimum {trip.min} to go ahead</Badge>
              {trip.interestedCount + (status === 'interested' ? 1 : 0) > 0 && <Badge>{trip.interestedCount + (status === 'interested' ? 1 : 0)} interested · no place held</Badge>}
            </div>
            <div className="divider" style={{ background: 'var(--line)' }} />
            <div className="td-people">
              {members.map((p) => (
                <PersonRow key={p.id} person={p} />
              ))}
              {isGoing && (
                <div className="td-person you">
                  <Avatar initials="S" />
                  <span className="stack gap-4 grow" style={{ lineHeight: 1.35 }}>
                    <span className="bold" style={{ fontSize: 17 }}>
                      Sophia Laurent · You
                    </span>
                    <span className="muted" style={{ fontSize: 14 }}>
                      BSc Computer Science · Year 2
                    </span>
                  </span>
                  <Badge tone="success">
                    <Icon name="check" size={14} /> Going
                  </Badge>
                </div>
              )}
            </div>
          </section>

          <section className="td-card" aria-labelledby="glance">
            <h2 id="glance" className="td-card-title">
              The day at a glance
            </h2>
            <div className="stack gap-16">
              <div className="td-stop td-stop-meet">
                <p className="td-time">{trip.meet.time}</p>
                <div className="stack" style={{ gap: 4, lineHeight: 1.35 }}>
                  <p className="bold" style={{ fontSize: 17 }}>
                    Meet at {trip.meet.place}
                  </p>
                  <p className="muted" style={{ fontSize: 15 }}>
                    {isGoing ? `Look for ${first(organizer)} — the group leaves at ${trip.meet.leave}.` : `Public meeting spot · the group leaves at ${trip.meet.leave}.`}
                  </p>
                </div>
              </div>
              {trip.itinerary.map((s) => (
                <div key={s.time} className="td-stop">
                  <p className="td-time">{s.time}</p>
                  <p className="bold" style={{ fontSize: 17, lineHeight: 1.35 }}>
                    {s.what}
                  </p>
                </div>
              ))}
              <p className="muted" style={{ fontSize: 15 }}>
                {trip.meet.back}.
              </p>
            </div>
          </section>

          <section className="td-card" aria-labelledby="getting-there">
            <h2 id="getting-there" className="td-card-title">
              Getting there
            </h2>
            <div className="td-notice">
              <img src={info} width={20} height={20} alt="" />
              <div className="stack" style={{ gap: 6, lineHeight: 1.35 }}>
                <p className="bold" style={{ fontSize: 17 }}>
                  {trip.transport.title}
                </p>
                <p style={{ fontSize: 15 }}>{trip.transport.detail}</p>
              </div>
            </div>
          </section>

          <section className="td-card" aria-labelledby="good-to-know">
            <h2 id="good-to-know" className="td-card-title">
              Good to know
            </h2>
            <ul className="td-tips">
              {trip.goodToKnow.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="td-card td-aside" aria-labelledby="estimate">
          <h2 id="estimate" className="td-card-title">
            Your share
          </h2>
          <div className="stack gap-4">
            <p className="bold" style={{ fontSize: 34, lineHeight: 1.1 }}>
              CAD {money(perPerson)}
            </p>
            <p className="muted" style={{ fontSize: 15 }}>
              {money(groupTotal)} group total ÷ {splitBy} {isGoing ? 'people going' : full ? 'people, if a place opens for you' : `people (${confirmed} going + you)`}
            </p>
          </div>
          <div>
            <span className={`tag ${underBudget >= 0 ? 'tag-success' : 'tag-warn'}`}>
              {underBudget >= 0 && <Icon name="check" size={14} />}
              {underBudget >= 0 ? `${money(underBudget)} under your $${ME.budgetMax} budget` : `${money(-underBudget)} over your $${ME.budgetMax} budget`}
            </span>
          </div>
          {!isGoing && !full && currentShare > perPerson && (
            <p className="td-share-note">
              Joining lowers everyone’s share from {money(currentShare)} to {money(perPerson)}.
              {splitBy < trip.max && ` If all ${trip.max} places fill, it drops to ${money(shareAtMax)}.`}
            </p>
          )}
          <div className="stack gap-12">
            {trip.costs.map((c) => (
              <div key={c.label} className="row between gap-20" style={{ fontSize: 16 }}>
                <p className="muted">{c.label}</p>
                <p>
                  {money(lineShare(c.total, view))}
                  {c.total > 0 && (
                    <span className="muted" style={{ fontSize: 13 }}>
                      {' '}
                      of {money(c.total)}
                    </span>
                  )}
                </p>
              </div>
            ))}
          </div>
          <button type="button" className="td-more" aria-expanded={costsOpen} onClick={() => toggle(`costs/${trip.id}`)}>
            What’s included
            <img src={chevron} width={16} height={16} alt="" style={{ transform: costsOpen ? 'rotate(180deg)' : undefined }} />
          </button>
          {costsOpen && (
            <div className="stack gap-12 td-inclusions">
              <div>
                <p className="bold">Included in this estimate</p>
                <p className="muted">{trip.costs.filter((c) => c.total > 0).map((c) => c.label.split(' · ')[0]).join(', ')}.</p>
              </div>
              <div>
                <p className="bold">Not included</p>
                <p className="muted">{trip.excluded}. No payment is collected in TravelBuddy — the group settles costs directly.</p>
              </div>
            </div>
          )}
          <p className="caption">{SHARE_RULE}</p>

          {ctaButton()}
          {isGoing ? (
            <button type="button" className="td-leave" onClick={() => setModal('leave')}>
              Can’t make it? Leave this trip
            </button>
          ) : status === 'waitlisted' ? (
            <p className="caption">You’re #{view.waitlistPosition} in line · No place held</p>
          ) : full ? (
            <p className="caption">
              Full · {trip.waitlistAhead} {trip.waitlistAhead === 1 ? 'student' : 'students'} waiting · Respond by {trip.joinBy}
            </p>
          ) : (
            <p className="caption">
              Join by {trip.joinBy} · {spotsLeft} {spotsLeft === 1 ? 'place' : 'places'} left · No payment now
            </p>
          )}
        </aside>
      </div>

      {/* Mobile: keep the price and the primary action within thumb reach (F6) */}
      <div className="td-mobilebar" aria-label="Trip actions">
        <div className="stack" style={{ gap: 2 }}>
          <p className="bold" style={{ fontSize: 18 }}>
            CAD {money(perPerson)}
          </p>
          <p className="muted" style={{ fontSize: 13 }}>
            your share{isGoing ? '' : ' if you join'}
          </p>
        </div>
        {ctaButton('td-mobilebar-cta')}
      </div>

      <JoinModal open={modal === 'join'} view={view} onClose={() => setModal(null)} onConfirm={() => { actions.join(trip.id); navigate(`/trips/${trip.id}/joined`); }} />

      <Modal open={modal === 'waitlist'} onClose={() => setModal(null)} labelledBy="wl-title" width={520}>
        <h2 id="wl-title" className="h2">
          Join the waitlist?
        </h2>
        <p className="body">
          {trip.title} is full ({confirmed} / {trip.max}). You’ll be <strong>#{view.waitlistPosition}</strong> in line.
        </p>
        <ul className="modal-list">
          <li>Joining the waitlist does not reserve a place.</li>
          <li>You’re not added to the cost split until you accept an offered place.</li>
          <li>You can leave the waitlist at any time.</li>
        </ul>
        <div className="stack gap-12">
          <Button className="btn-plan" onClick={() => { actions.joinWaitlist(trip.id); setModal(null); toast(`You’re #${view.waitlistPosition} on the waitlist`); }}>
            Join waitlist
          </Button>
          <Button variant="neutral" block onClick={() => setModal(null)}>
            Not now
          </Button>
        </div>
      </Modal>

      {/* Destructive dialog: focus starts on the safe choice (F1) */}
      <Modal open={modal === 'leave'} onClose={() => setModal(null)} labelledBy="leave-title" width={520}>
        <h2 id="leave-title" className="h2">
          Leave {trip.title}?
        </h2>
        <p className="body">
          {first(organizer)} will be notified and your place opens up{trip.waitlistAhead ? ' for the next student on the waitlist' : ''}. The group will be {confirmed - 1} of {trip.max}
          {confirmed - 1 < trip.min ? `, below the minimum of ${trip.min}` : ''}, so each remaining share rises to {money(groupTotal / Math.max(1, confirmed - 1))}.
        </p>
        <p className="caption">You can rejoin later while places remain.</p>
        <div className="stack gap-12">
          <Button variant="neutral" block data-autofocus onClick={() => setModal(null)}>
            Keep my place
          </Button>
          <button
            type="button"
            className="btn btn-plan btn-danger-solid"
            onClick={() => {
              actions.leave(trip.id);
              setModal(null);
              toast(`You left ${trip.title}`, { label: 'Undo', onClick: () => actions.restore(trip.id, 'confirmed') });
            }}
          >
            Leave trip
          </button>
        </div>
      </Modal>
    </div>
  );
}

/* ---------------- Review your place (overlay) ---------------- */
function JoinModal({ open, view, onClose, onConfirm }: { open: boolean; view: TripView; onClose: () => void; onConfirm: () => void }) {
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState(false);
  const { trip, perPerson, confirmed, groupTotal, currentShare, splitBy } = view;
  const organizer = PEOPLE[trip.organizerId];
  const close = () => {
    setConsent(false);
    setError(false);
    onClose();
  };

  return (
    <Modal open={open} onClose={close} labelledBy="join-title">
      <h2 id="join-title" className="h2">
        Join this trip?
      </h2>
      <div style={{ color: 'var(--muted)', fontSize: 16, lineHeight: 1.4 }}>
        <p>
          {trip.title} · {trip.dateLabel}
        </p>
        <p>
          Meet {trip.meet.place}, {trip.meet.time} · {trip.meet.back}
        </p>
      </div>
      <div className="stack gap-8" style={{ background: 'var(--surface-subtle)', borderRadius: 16, padding: 20, lineHeight: 1.4 }}>
        <p className="h2">Your share: CAD {money(perPerson)}</p>
        <p style={{ fontSize: 16 }}>
          {money(groupTotal)} group total split {splitBy} ways ·{' '}
          {trip.costs
            .filter((c) => c.total > 0)
            .map((c) => `${c.label.split(' · ')[0]} ${money(c.total / splitBy)}`)
            .join(' · ')}
        </p>
        {currentShare > perPerson && (
          <p className="bold" style={{ fontSize: 15, color: 'var(--success-text)' }}>
            You joining lowers everyone’s share from {money(currentShare)} to {money(perPerson)}.
          </p>
        )}
        <p style={{ color: 'var(--muted)', fontSize: 14 }}>No payment now. {trip.excluded} not included.</p>
      </div>
      <ul className="modal-list">
        <li>
          You’ll be participant {confirmed + 1} of {trip.max}. {first(organizer)} will be notified.
        </li>
        <li>The trip chat and exact pickup details unlock as soon as you confirm.</li>
        <li>{SHARE_RULE}</li>
      </ul>
      <label className={`consent${error ? ' error' : ''}`}>
        <input
          type="checkbox"
          className="sr-only"
          checked={consent}
          aria-describedby={error ? 'consent-error' : undefined}
          onChange={(e) => {
            setConsent(e.target.checked);
            setError(false);
          }}
        />
        <span className={`consent-box${consent ? ' on' : ''}`} aria-hidden="true">
          {consent && <Icon name="check" size={16} />}
        </span>
        <span className="bold">
          I agree to the schedule, meeting at {trip.meet.place} at {trip.meet.time}, and a CAD {money(perPerson)} share.
        </span>
      </label>
      {error && (
        <p id="consent-error" role="alert" className="bold" style={{ color: 'var(--danger-text)', fontSize: 15 }}>
          Agree to the plan to continue.
        </p>
      )}
      <div className="stack gap-12">
        <Button
          className="btn-plan"
          onClick={() => {
            if (!consent) {
              setError(true);
              return;
            }
            setConsent(false);
            onConfirm();
          }}
        >
          Confirm &amp; join
        </Button>
        <Button variant="neutral" block onClick={close}>
          Not yet — back to trip details
        </Button>
      </div>
    </Modal>
  );
}

/* ---------------- Trip joined ---------------- */
export function TripJoined() {
  const { id } = useParams();
  const view = useTrip(id);
  if (!view) return <Navigate to="/search" replace />;
  if (view.status !== 'confirmed') return <Navigate to={`/trips/${view.trip.id}`} replace />;
  const { trip, confirmed, perPerson, groupTotal } = view;
  const organizer = PEOPLE[trip.organizerId];
  const others = trip.memberIds.map((m) => first(PEOPLE[m]));

  return (
    <div className="page" style={{ gap: 24 }}>
      <AppNav active="My trips" />
      <PageHeading eyebrow="My trips / Confirmed" title={`You’re going to ${trip.city}`} lead={`${first(organizer)} has been notified.`} />
      <div className="banner success" role="status">
        <img src={circleCheck} width={20} height={20} alt="" />
        <p className="bold">
          Place confirmed · {confirmed} of {trip.max} participants
        </p>
      </div>
      <Hero view={view} title={trip.title} subtitle={`${trip.shortDate} · Meet ${trip.meet.place}, ${trip.meet.time}`} />
      <div className="row items-start gap-24 responsive-row">
        <section className="td-card grow" style={{ gap: 20 }}>
          <div className="row items-start gap-24 wrap">
            <div className="stack grow" style={{ gap: 6 }}>
              <p className="muted bold" style={{ fontSize: 14 }}>
                Your share
              </p>
              <p className="bold" style={{ fontSize: 30, lineHeight: 1.35 }}>
                CAD {money(perPerson)}
              </p>
              <p className="muted" style={{ fontSize: 16 }}>
                {money(groupTotal)} group total ÷ {confirmed} people going
              </p>
            </div>
            <div className="stack" style={{ gap: 6, lineHeight: 1.35 }}>
              <p className="muted bold" style={{ fontSize: 14 }}>
                Group size
              </p>
              <p className="bold" style={{ fontSize: 28 }}>
                {confirmed} of {trip.max} going
              </p>
              <p className="muted" style={{ fontSize: 15 }}>
                Minimum {trip.min} · {trip.max - confirmed} {trip.max - confirmed === 1 ? 'place' : 'places'} left
              </p>
            </div>
          </div>
          <div className="row gap-12 wrap">
            <Button to={`/messages/${trip.id}`}>Open trip chat</Button>
            <Button variant="secondary" to={`/trips/${trip.id}`}>
              View trip details
            </Button>
          </div>
        </section>
        <aside className="td-card td-aside">
          <h2 className="td-card-title">Before you head out</h2>
          <ol className="next-steps">
            <li>
              <strong>
                Meet at {trip.meet.place}, {trip.meet.time}.
              </strong>
              <span>The group leaves at {trip.meet.leave}. It’s pinned at the top of your trip chat.</span>
            </li>
            <li>
              <strong>Say hello in your trip chat.</strong>
              <span>
                Meet {others.slice(0, -1).join(', ')} and {others[others.length - 1]}.
              </span>
            </li>
            <li>
              <strong>Watch for plan updates.</strong>
              <span>{SHARE_RULE}</span>
            </li>
          </ol>
          <Link to="/my-trips" className="link">
            See it in My trips <Icon name="arrowRight" size={16} />
          </Link>
        </aside>
      </div>
    </div>
  );
}

/* ---------------- Companion profile ---------------- */
export function PersonProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const p = id ? PEOPLE[id] : undefined;
  if (!p) return <Navigate to="/home" replace />;
  const theirTrips = TRIPS.filter((t) => t.memberIds.includes(p.id));

  return (
    <div className="page">
      <AppNav active="Find trips" />
      <div className="stack gap-12">
        <button type="button" className="link" onClick={() => navigate(-1)}>
          <Icon name="arrowLeft" size={16} /> Back
        </button>
        <PageHeading eyebrow="Find trips / Companion profile" title={`Meet ${first(p)}`} lead="Get to know the student behind your next adventure." />
      </div>
      <div className="row items-start gap-20 responsive-row">
        <section className="card" style={{ width: 820, padding: 28 }}>
          <div className="row gap-20">
            <span className="profile-pic">
              <img src={genericAvatar} width={71} height={72} alt="" />
              <span className="profile-pic-check" aria-hidden="true" />
            </span>
            <div className="stack gap-4">
              <p className="bold" style={{ fontSize: 36, lineHeight: 1.3 }}>
                {p.name}
              </p>
              <p className="label" style={{ color: 'var(--success-text)' }}>
                <Icon name="verified" size={16} /> University email verified
              </p>
            </div>
          </div>
          <div className="row gap-12 wrap">
            <span className="tag tag-neutral">{p.university}</span>
            <span className="tag tag-neutral">{p.program}</span>
            <span className="tag tag-neutral">{p.term}</span>
            <span className={`tag ${p.exchange ? 'tag-info' : 'tag-neutral'}`}>{p.exchange ? 'Exchange student' : 'Not on exchange'}</span>
          </div>
          <dl className="profile-facts">
            <div>
              <dt>From</dt>
              <dd>{p.from}</dd>
            </div>
            <div>
              <dt>Speaks</dt>
              <dd>{p.languages}</dd>
            </div>
            <div>
              <dt>Track record</dt>
              <dd>
                {p.tripsJoined} trips with McGill students · no cancellations
              </dd>
            </div>
          </dl>
          <p className="bold" style={{ fontSize: 24, lineHeight: 1.4 }}>
            A little about {first(p)}
          </p>
          <p style={{ fontSize: 20, lineHeight: 1.4 }}>{p.bio}</p>
          <div className="row gap-12 wrap">
            {p.interests.map((t) => (
              <span key={t} className="tag tag-success">
                {t}
              </span>
            ))}
          </div>
          <p className="bold" style={{ fontSize: 22, lineHeight: 1.4 }}>
            Travel style
          </p>
          <p className="lead">{p.style}</p>
        </section>
        <aside className="card" style={{ width: 516, padding: 28, lineHeight: 1.4 }}>
          <p className="bold" style={{ fontSize: 32 }}>
            {p.tripsJoined} trips joined
          </p>
          <p className="lead">
            {p.tripsOrganized} organized · Member since {p.memberSince}
          </p>
          <p className="bold" style={{ fontSize: 18 }}>
            Upcoming trips with {first(p)}
          </p>
          <div className="stack gap-8">
            {theirTrips.map((t) => (
              <Link key={t.id} to={`/trips/${t.id}`} className="mini-trip">
                <span className="bold">{t.title}</span>
                <span className="muted">
                  {t.shortDate} · {t.organizerId === p.id ? 'Organizer' : 'Participant'}
                </span>
              </Link>
            ))}
          </div>
          <p className="caption">Messaging opens in a trip chat once you both confirm the same trip.</p>
        </aside>
      </div>
    </div>
  );
}
