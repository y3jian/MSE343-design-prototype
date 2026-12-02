import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ME } from '../data/trips';
import type { Participation, TripView } from '../state/store';

/** Participation status label — always words + colour (dual encoding, M3 §2.6). */
export function StatusTag({ status, full }: { status?: Participation; full?: boolean }) {
  if (status === 'confirmed') return <span className="tag tag-success">✓ You’re going</span>;
  if (status === 'waitlisted') return <span className="tag tag-warn">⏳ Waitlisted</span>;
  if (status === 'interested') return <span className="tag tag-info">★ Saved · no place held</span>;
  if (status === 'declined') return <span className="tag tag-neutral">You left this trip</span>;
  if (full) return <span className="tag tag-warn">Full · waitlist open</span>;
  return null;
}

/** Destination photo, or a tinted placeholder with the place name until a photo is added. */
export function TripMedia({ image, tone, label, className = '', children }: { image?: string; tone: string; label: string; className?: string; children?: ReactNode }) {
  return (
    <div className={`trip-media ${className}`} style={{ background: tone }}>
      {image ? <img src={image} alt={`${label}`} loading="lazy" /> : <span className="trip-media-label">{label}</span>}
      {children && <div className="trip-media-overlay">{children}</div>}
    </div>
  );
}

/** One card design for every trip list: Home, Search results and Discover. */
export function TripCard({ view, budget = ME.budgetMax, showDistance, sameDate }: { view: TripView; budget?: number; showDistance?: boolean; sameDate?: boolean }) {
  const { trip, status, perPerson, spotsLeft, full } = view;
  const withinBudget = perPerson <= budget;
  return (
    <Link to={`/trips/${trip.id}`} className="trip-card">
      <TripMedia image={trip.image} tone={trip.tone} label={trip.destination.split(",")[0]} className="trip-card-media">
        <StatusTag status={status} full={full} />
      </TripMedia>
      <div className="trip-card-body">
      <div className="trip-card-top">
        <p className="trip-card-meta">
          {trip.shortDate} · {trip.duration}
          {showDistance && <> · {trip.km} km from McGill</>}
        </p>
      </div>
      <h3 className="trip-card-title">{trip.title}</h3>
      <p className="muted" style={{ fontSize: 15 }}>
        {trip.destination}
      </p>
      <div className="row gap-8 wrap">
        <span className={`tag ${withinBudget ? 'tag-success' : 'tag-warn'}`}>{withinBudget ? `✓ Within $${budget} budget` : `$${perPerson - budget} over budget`}</span>
        {sameDate && <span className="tag tag-success">✓ Your date</span>}
        {trip.experiences.map((x) => (
          <span key={x} className="tag tag-neutral">
            {x}
          </span>
        ))}
      </div>
      <div className="trip-card-foot">
        <div>
          <p className="bold trip-card-price" style={{ fontSize: 24 }}>
            CAD ${perPerson}
            <span className="muted" style={{ fontSize: 15, fontWeight: 400 }}>
              {' '}
              / person
            </span>
          </p>
          <p className="muted" style={{ fontSize: 14 }}>
            {full ? `${view.confirmed} / ${trip.max} confirmed` : `${view.confirmed} going · ${spotsLeft} ${spotsLeft === 1 ? 'place' : 'places'} left`}
          </p>
        </div>
        <span className="trip-card-cta" aria-hidden="true">
          View trip <span className="arrow">→</span>
        </span>
      </div>
      </div>
    </Link>
  );
}
