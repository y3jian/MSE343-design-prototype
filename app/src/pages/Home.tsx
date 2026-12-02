import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AppNav } from '../components/AppNav';
import { StatusTag, TripCard, TripMedia } from '../components/TripCard';
import { Button } from '../components/ui';
import { ME, tripPhoto } from '../data/trips';
import { useDerived, useStore, useTrips } from '../state/store';
import heroImg from '../assets/login-hero.jpg';
import './Home.css';

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

export const DURATIONS = ['Day trip', 'Weekend', '1 week+'] as const;
export const EXPERIENCES = ['Culture', 'Outdoors', 'Food', 'Adventure', 'Nature'] as const;

/** Shared search form (Home + Search results) so the user's choices persist between screens (M2 #2, M3 §2.4). */
export interface SearchCriteria {
  q: string;
  date: string;
  budget: number;
  duration: string;
  exp: string;
}

export function criteriaToQuery(c: SearchCriteria) {
  const p = new URLSearchParams();
  if (c.q.trim()) p.set('q', c.q.trim());
  if (c.date) p.set('date', c.date);
  p.set('budget', String(c.budget));
  if (c.duration) p.set('duration', c.duration);
  if (c.exp) p.set('exp', c.exp);
  return p.toString();
}

export function SearchForm({ initial, compact }: { initial: SearchCriteria; compact?: boolean }) {
  const navigate = useNavigate();
  const [c, setC] = useState(initial);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    navigate(`/search?${criteriaToQuery(c)}`);
  };
  return (
    <form className={`search-form${compact ? ' compact' : ''}`} onSubmit={submit} role="search">
      <label className="sf-field sf-dest">
        <span>Destination</span>
        <input className="input" placeholder="Anywhere near Montreal" value={c.q} onChange={(e) => setC({ ...c, q: e.target.value })} />
      </label>
      <label className="sf-field">
        <span>Date</span>
        <input className="input" type="date" value={c.date} min="2026-11-01" onChange={(e) => setC({ ...c, date: e.target.value })} />
      </label>
      <label className="sf-field sf-budget">
        <span>Max budget · CAD</span>
        <span className="money-input">
          <span aria-hidden="true">$</span>
          <input
            className="input"
            inputMode="numeric"
            value={c.budget}
            onChange={(e) => setC({ ...c, budget: Math.min(2000, Number(e.target.value.replace(/\D/g, '')) || 0) })}
            aria-describedby="budget-hint"
          />
        </span>
      </label>
      <label className="sf-field">
        <span>Duration</span>
        <select className="input" value={c.duration} onChange={(e) => setC({ ...c, duration: e.target.value })}>
          <option value="">Any length</option>
          {DURATIONS.map((d) => (
            <option key={d}>{d}</option>
          ))}
        </select>
      </label>
      <label className="sf-field">
        <span>Experience</span>
        <select className="input" value={c.exp} onChange={(e) => setC({ ...c, exp: e.target.value })}>
          <option value="">Any experience</option>
          {EXPERIENCES.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </label>
      <button type="submit" className="btn btn-primary sf-submit">
        Find trips
      </button>
      {!compact && (
        <p id="budget-hint" className="caption sf-hint">
          Budget prefilled from your profile (${ME.budgetMax}). Per-person estimates include transport, food and activities.
        </p>
      )}
    </form>
  );
}

export function Home() {
  const trips = useTrips();
  const { state } = useStore();
  const { statusLabel, statusTone } = useDerived();
  const joined = trips.filter((t) => t.status === 'confirmed');
  const popular = [...trips].sort((a, b) => Number(b.trip.tags.includes('Popular')) - Number(a.trip.tags.includes('Popular'))).slice(0, 3);

  return (
    <div className="page">
      <AppNav active="Find trips" />
      <section className="home-hero" aria-labelledby="where-to">
        <img className="home-hero-bg" src={heroImg} alt="" />
        <div className="home-hero-copy">
          <p className="home-hero-eyebrow">✈ {trips.length} student trips leaving from Montreal</p>
          <h1 className="h-display">
            {greeting()}, Sophia.
            <br />
            <span className="home-hero-accent">Where to next?</span>
          </h1>
          <p className="lead">Find students heading the same way, split the cost, or start a trip of your own.</p>
        </div>
        <h2 id="where-to" className="sr-only">
          Where to?
        </h2>
        <SearchForm initial={{ q: '', date: '', budget: ME.budgetMax, duration: '', exp: '' }} />
      </section>

      <section className="stack gap-16" aria-labelledby="upcoming">
        <div className="row between gap-16">
          <h2 id="upcoming" className="h3">
            Your upcoming trips
          </h2>
          <Link to="/my-trips" className="link">
            All my trips →
          </Link>
        </div>
        <div className="upcoming-list">
          {joined.map((v) => (
            <Link key={v.trip.id} to={`/trips/${v.trip.id}`} className="upcoming-row">
              <TripMedia image={v.trip.image} tone={v.trip.tone} label="" className="upcoming-thumb" />
              <span className="upcoming-date">
                <span>{v.trip.shortDate.split(' ')[0]}</span>
                <strong>{v.trip.shortDate.split(' ')[1]}</strong>
              </span>
              <span className="stack gap-4 grow">
                <span className="bold" style={{ fontSize: 18 }}>
                  {v.trip.title}
                </span>
                <span className="muted" style={{ fontSize: 14 }}>
                  {v.confirmed} / {v.trip.max} confirmed · CAD ${v.perPerson} / person
                </span>
              </span>
              <StatusTag status="confirmed" />
            </Link>
          ))}
          <Link to="/organizer/laurentians" className="upcoming-row">
            <TripMedia image={tripPhoto('laurentians-cabin')} tone="linear-gradient(135deg, #2f4a3a, #6a8f5e)" label="" className="upcoming-thumb" />
            <span className="upcoming-date">
              <span>Dec</span>
              <strong>5</strong>
            </span>
            <span className="stack gap-4 grow">
              <span className="bold" style={{ fontSize: 18 }}>
                Laurentians cabin weekend
              </span>
              <span className="muted" style={{ fontSize: 14 }}>
                You’re the organizer · {state.organizerState === 'pending' ? 'Ready for you to confirm' : 'Group confirmed'}
              </span>
            </span>
            <span className={`tag tag-${statusTone === 'neutral' ? 'neutral' : statusTone}`}>{statusLabel.split(' · ')[0]}</span>
          </Link>
          {joined.length === 0 && <p className="caption upcoming-empty">You haven’t joined a trip yet. Trips you confirm will appear here.</p>}
        </div>
      </section>

      <section className="stack gap-16" aria-labelledby="popular">
        <div className="row between gap-16">
          <h2 id="popular" className="h3">
            Popular with McGill students
          </h2>
          <Link to="/discover" className="link">
            Explore by distance →
          </Link>
        </div>
        <div className="trip-grid">
          {popular.map((v) => (
            <TripCard key={v.trip.id} view={v} showDistance />
          ))}
        </div>
      </section>

      <section className="create-cta">
        <div className="stack gap-8 grow">
          <h2 className="h3">Have somewhere in mind?</h2>
          <p className="lead">Organize your own trip. Enter the group total and TravelBuddy works out everyone’s share.</p>
        </div>
        <Button variant="secondary" to="/create/destination">
          Create a trip
        </Button>
      </section>
    </div>
  );
}
