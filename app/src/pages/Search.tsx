import { useMemo, useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AppNav } from '../components/AppNav';
import { Button, PageHeading } from '../components/ui';
import { useRoutes } from '../state/store';
import './Search.css';

interface Criteria {
  destination: string;
  dates: string;
  budget: string;
  experience: string;
}

function CriteriaForm({ initial, onSubmit }: { initial: Criteria; onSubmit: (c: Criteria) => void }) {
  const [c, setC] = useState(initial);
  const fields: { key: keyof Criteria; label: string }[] = [
    { key: 'destination', label: 'Destination' },
    { key: 'dates', label: 'Dates' },
    { key: 'budget', label: 'Budget · CAD' },
    { key: 'experience', label: 'Experience' },
  ];
  return (
    <form
      className="stack gap-20"
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        onSubmit(c);
      }}
    >
      <div className="row items-start gap-20 responsive-row">
        {fields.map((f) => (
          <label key={f.key} className="field grow">
            <span className="bold muted" style={{ fontSize: 14, lineHeight: 1.4 }}>
              {f.label}
            </span>
            <input className="input search-value" value={c[f.key]} onChange={(e) => setC({ ...c, [f.key]: e.target.value })} />
          </label>
        ))}
      </div>
      <div>
        <button type="submit" className="btn btn-primary">
          Find trips
        </button>
      </div>
    </form>
  );
}

const DEFAULT_CRITERIA: Criteria = {
  destination: 'Near Montreal',
  dates: 'Nov 14, 2026 - Nov 15, 2026',
  budget: '$50–$120',
  experience: 'Culture & outdoors',
};

/** Destinations that return results; anything else lands on the empty state (05a). */
function hasResults(destination: string) {
  const q = destination.trim().toLowerCase();
  if (!q) return true;
  return ['montreal', 'quebec', 'québec', 'laurentian', 'hilaire', 'near'].some((k) => q.includes(k));
}

function useSearchNav() {
  const navigate = useNavigate();
  return (c: Criteria) => navigate(`${hasResults(c.destination) ? '/search' : '/search/empty'}?q=${encodeURIComponent(c.destination)}`);
}

/* ---------------- 05 Search results (Figma 4002:234) ---------------- */
export function SearchResults() {
  const [params] = useSearchParams();
  const go = useSearchNav();
  const routes = useRoutes();
  const q = params.get('q') || DEFAULT_CRITERIA.destination;
  const [filters, setFilters] = useState(['Nov 14', 'Up to $120', 'Day trip', 'Culture & outdoors']);
  const [sort, setSort] = useState('Best match');

  const trips = useMemo(() => {
    const list = [
      { title: 'A day in Old Quebec', price: 90, to: routes.quebecDetails },
      { title: 'A day in the Laurentians', price: 105, to: '/trips/laurentians-day' },
      { title: 'Mont-Saint-Hilaire hike', price: 65, to: '/trips/mont-saint-hilaire' },
    ];
    if (sort === 'Price · low to high') return [...list].sort((a, b) => a.price - b.price);
    if (sort === 'Price · high to low') return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [sort, routes.quebecDetails]);

  return (
    <div className="page">
      <AppNav active="Find trips" />
      <PageHeading eyebrow="05 Search results" title="A little closer to your next adventure" lead="Trips that match your dates, budget and travel style." />
      <div className="stack gap-24">
        <section className="card" style={{ padding: 28 }}>
          <CriteriaForm key={q} initial={{ ...DEFAULT_CRITERIA, destination: q }} onSubmit={go} />
        </section>

        <div className="row items-start gap-20 responsive-row">
          <p className="grow bold" style={{ fontSize: 24, lineHeight: 1.4 }}>
            {trips.length} trips for your next day off
          </p>
          <label className="field grow">
            <span className="bold muted" style={{ fontSize: 14, lineHeight: 1.4 }}>
              Sort by
            </span>
            <select className="input search-value" value={sort} onChange={(e) => setSort(e.target.value)}>
              <option>Best match</option>
              <option>Price · low to high</option>
              <option>Price · high to low</option>
            </select>
          </label>
        </div>

        {filters.length > 0 && (
          <div className="row gap-12 wrap" aria-label="Active filters">
            {filters.map((f) => (
              <span key={f} className="filter-chip">
                {f}
                <button type="button" aria-label={`Remove filter ${f}`} onClick={() => setFilters(filters.filter((x) => x !== f))}>
                  ×
                </button>
              </span>
            ))}
          </div>
        )}

        <div className="search-grid">
          {trips.map((t) => (
            <article key={t.title} className="card" style={{ padding: 28 }}>
              <h3 className="bold" style={{ fontSize: 27, lineHeight: 1.4 }}>
                {t.title}
              </h3>
              <p className="body muted">Nov 14, 2026 · Day trip</p>
              <div className="row gap-20">
                <span className="status grow match-tag">Within budget</span>
                <span className="status grow match-tag">Same dates</span>
              </div>
              <p className="bold" style={{ fontSize: 24, lineHeight: 1.4 }}>
                CAD ${t.price} / person
              </p>
              <p className="small muted">Verified university students · Shared travel plan</p>
              <div>
                <Button to={t.to}>View trip</Button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------- 05a Search empty state (Figma 4002:258) ---------------- */
export function SearchEmpty() {
  const [params] = useSearchParams();
  const go = useSearchNav();
  const q = params.get('q') || 'Gaspé';
  return (
    <div className="page">
      <AppNav active="Find trips" />
      <PageHeading eyebrow="05a Search empty state" title="No trips match just yet" lead="Try a wider date range or a little more room in your budget." />
      <section className="card" style={{ padding: 28 }}>
        <CriteriaForm key={q} initial={{ ...DEFAULT_CRITERIA, destination: q }} onSubmit={go} />
        <p className="status warn match-tag">No matching trips · 0 results</p>
        <p className="bold" style={{ fontSize: 30, lineHeight: 1.4 }}>
          No Results
        </p>
        <p className="lead">There are no trips to {q} that meet all of these filters. Try nearby destinations, flexible dates or a budget up to $150.</p>
        <div>
          <Button to="/search">Reset filters</Button>
        </div>
        <p className="h4">Or organize the trip you wish existed.</p>
        <div>
          <Button to="/create/destination">Create a trip</Button>
        </div>
      </section>
    </div>
  );
}
