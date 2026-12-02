import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AppNav } from '../components/AppNav';
import { TripCard } from '../components/TripCard';
import { Button, PageHeading } from '../components/ui';
import { ME } from '../data/trips';
import { useTrips, type TripView } from '../state/store';
import { SearchForm, criteriaToQuery, type SearchCriteria } from './Home';
import './Search.css';

const NEARBY_WORDS = ['montreal', 'mcgill', 'near', 'anywhere', 'quebec province'];

function matchesDestination(v: TripView, q: string) {
  const s = q.trim().toLowerCase();
  if (!s || NEARBY_WORDS.some((w) => s.includes(w))) return true;
  const hay = `${v.trip.title} ${v.trip.destination} ${v.trip.city}`.toLowerCase();
  return s.split(/[\s,]+/).filter(Boolean).every((w) => hay.includes(w));
}

/** Profile interests from Sophia's setup (Culture · Food · Day trips · Nature). */
const MY_INTERESTS = ['Culture', 'Food', 'Nature'];
/** Best match = has a place for you, shared interests, money left under budget, then closer to campus. */
function matchScore(v: TripView, budget: number) {
  const open = v.full ? 0 : 100;
  const shared = v.trip.experiences.filter((x) => MY_INTERESTS.includes(x)).length * 20;
  const headroom = Math.max(0, budget - v.perPerson) / 4;
  return open + shared + headroom - v.trip.km / 50;
}

const fmtDate = (iso: string) => new Date(iso + 'T12:00:00').toLocaleDateString('en-CA', { month: 'short', day: 'numeric' });

/* ---------------- 05 Search results (+ 05a empty state) ---------------- */
export function SearchResults() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const all = useTrips();
  const [sort, setSort] = useState('match');

  const c: SearchCriteria = {
    q: params.get('q') ?? '',
    date: params.get('date') ?? '',
    budget: Number(params.get('budget') ?? ME.budgetMax) || ME.budgetMax,
    duration: params.get('duration') ?? '',
    exp: params.get('exp') ?? '',
  };

  const results = useMemo(() => {
    const list = all.filter(
      (v) =>
        matchesDestination(v, c.q) &&
        (!c.date || v.trip.date === c.date) &&
        v.perPerson <= c.budget &&
        (!c.duration || v.trip.duration === c.duration) &&
        (!c.exp || v.trip.experiences.includes(c.exp as never)),
    );
    const sorted = [...list];
    if (sort === 'price') sorted.sort((a, b) => a.perPerson - b.perPerson);
    if (sort === 'date') sorted.sort((a, b) => a.trip.date.localeCompare(b.trip.date));
    if (sort === 'distance') sorted.sort((a, b) => a.trip.km - b.trip.km);
    if (sort === 'match') sorted.sort((a, b) => matchScore(b, c.budget) - matchScore(a, c.budget));
    return sorted;
  }, [all, c.q, c.date, c.budget, c.duration, c.exp, sort]);

  // Active filters become removable chips (M3 §2.4)
  const chips: { key: keyof SearchCriteria; label: string }[] = [];
  if (c.q.trim()) chips.push({ key: 'q', label: c.q.trim() });
  if (c.date) chips.push({ key: 'date', label: fmtDate(c.date) });
  if (c.budget < 2000) chips.push({ key: 'budget', label: `Up to $${c.budget}` });
  if (c.duration) chips.push({ key: 'duration', label: c.duration });
  if (c.exp) chips.push({ key: 'exp', label: c.exp });

  const without = (key: keyof SearchCriteria) => {
    const next = { ...c, [key]: key === 'budget' ? 2000 : '' } as SearchCriteria;
    return `/search?${criteriaToQuery(next)}`;
  };

  // For the empty state: which single filter is blocking results?
  const suggestions = chips
    .map((chip) => {
      const relaxed = { ...c, [chip.key]: chip.key === 'budget' ? 2000 : '' } as SearchCriteria;
      const n = all.filter(
        (v) =>
          matchesDestination(v, relaxed.q) &&
          (!relaxed.date || v.trip.date === relaxed.date) &&
          v.perPerson <= relaxed.budget &&
          (!relaxed.duration || v.trip.duration === relaxed.duration) &&
          (!relaxed.exp || v.trip.experiences.includes(relaxed.exp as never)),
      ).length;
      return { ...chip, n };
    })
    .filter((s) => s.n > 0);

  const empty = results.length === 0;

  return (
    <div className="page">
      <AppNav active="Find trips" />
      <PageHeading eyebrow="Find trips / Results" title={empty ? 'No trips match just yet' : 'A little closer to your next adventure'} lead={empty ? 'Try loosening one filter, or organize the trip you wish existed.' : 'Trips that match your dates, budget and travel style.'} />
      <div className="stack gap-24">
        <SearchForm key={params.toString()} initial={c} compact />

        <div className="row between gap-16 wrap">
          <div className="row gap-12 wrap" aria-label="Active filters">
            <p className="bold" style={{ fontSize: 20 }}>
              {results.length} {results.length === 1 ? 'trip' : 'trips'}
            </p>
            {chips.map((chip) => (
              <span key={chip.key} className="filter-chip">
                {chip.label}
                <button type="button" aria-label={`Remove filter ${chip.label}`} onClick={() => navigate(without(chip.key))}>
                  ×
                </button>
              </span>
            ))}
          </div>
          {!empty && (
            <label className="row gap-8">
              <span className="bold muted" style={{ fontSize: 14 }}>
                Sort by
              </span>
              <select className="input sort-select" value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="match">Best match for you</option>
                <option value="price">Lowest price</option>
                <option value="date">Soonest</option>
                <option value="distance">Closest to McGill</option>
              </select>
            </label>
          )}
        </div>

        {empty ? (
          <section className="card" style={{ padding: 28 }}>
            <p className="bold" style={{ fontSize: 26, lineHeight: 1.4 }}>
              {c.q.trim() ? `No trips to ${c.q.trim()} meet all of these filters.` : 'No trips meet all of these filters.'}
            </p>
            {suggestions.length > 0 && (
              <div className="stack gap-12">
                <p className="lead">Removing one filter would show:</p>
                <div className="row gap-12 wrap">
                  {suggestions.map((s) => (
                    <Button key={s.key} variant="secondary" onClick={() => navigate(without(s.key))}>
                      Remove “{s.label}” · {s.n} {s.n === 1 ? 'trip' : 'trips'}
                    </Button>
                  ))}
                </div>
              </div>
            )}
            <div className="divider" />
            <div className="row gap-16 wrap items-center">
              <p className="h4 grow">Or organize the trip you wish existed.</p>
              <Button to="/create/destination">Create a trip</Button>
              <Button variant="secondary" to="/discover">
                Browse Discover
              </Button>
            </div>
          </section>
        ) : (
          <div className="trip-grid">
            {results.map((v) => (
              <TripCard key={v.trip.id} view={v} budget={c.budget} sameDate={!!c.date} showDistance />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
