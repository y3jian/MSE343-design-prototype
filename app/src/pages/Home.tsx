import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AppNav } from '../components/AppNav';
import { AvatarGroup } from '../components/ui';
import nyc from '../assets/dest-nyc.jpg';
import vancouver from '../assets/dest-vancouver.png';
import paris from '../assets/dest-paris.jpg';
import banff from '../assets/dest-banff.jpg';
import a1 from '../assets/avatar-1.png';
import a2 from '../assets/avatar-2.png';
import a3 from '../assets/avatar-3.png';
import './Home.css';

const DISCOVER = [
  { city: 'New York City, NY', dates: 'Nov 2 - Nov 13, 2026', img: nyc, people: [a1, a2] },
  { city: 'Vancouver, BC', dates: 'May 5 - May 10, 2027', img: vancouver, people: [a1, a3] },
  { city: 'Paris, France', dates: 'June 10 - June 25, 2027', img: paris, people: [a1, a2, a3] },
];

const DURATIONS = ['1 day', 'Weekend', '1 week+'];
const EXPERIENCES = ['Culture', 'Outdoors', 'Food', 'Adventure'];

/** Destinations that have published trips in the prototype. Anything else shows the empty state (05a). */
const KNOWN = ['', 'quebec', 'québec', 'quebec city', 'laurentians', 'mont-saint-hilaire', 'montreal', 'ottawa', 'tremblant'];

export function Home() {
  const navigate = useNavigate();
  const [dest, setDest] = useState('');
  const [budget, setBudget] = useState(1000);
  const [date, setDate] = useState('');
  const [duration, setDuration] = useState<string | null>(null);
  const [experience, setExperience] = useState<string | null>(null);

  const search = (e: FormEvent) => {
    e.preventDefault();
    const q = dest.trim().toLowerCase();
    const match = KNOWN.some((k) => k && (q.includes(k) || k.includes(q))) || q === '';
    navigate(match ? `/search${q ? `?q=${encodeURIComponent(dest.trim())}` : ''}` : `/search/empty?q=${encodeURIComponent(dest.trim())}`);
  };

  return (
    <div className="page">
      <AppNav active="Find trips" />
      <h1 className="h-display">Good morning, Sophia</h1>

      <section className="stack gap-16">
        <h2 className="h3">Where to?</h2>
        <form className="home-search" onSubmit={search}>
          <input className="home-search-dest" placeholder="Enter a destination" value={dest} onChange={(e) => setDest(e.target.value)} aria-label="Destination" />
          <label className="home-search-select">
            <span className="sr-only">Dates</span>
            <input
              type={date ? 'date' : 'text'}
              className="home-date"
              aria-label="Dates"
              placeholder="Dates"
              value={date}
              onFocus={(e) => (e.currentTarget.type = 'date')}
              onBlur={(e) => !e.currentTarget.value && (e.currentTarget.type = 'text')}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
          <label className="home-slider">
            <span className="row between">
              <span>Budget (CAD)</span>
              <span className="home-slider-out">$0-{budget}</span>
            </span>
            <input type="range" min={100} max={1000} step={50} value={budget} onChange={(e) => setBudget(Number(e.target.value))} />
          </label>
          <label className="home-search-select">
            <span className="sr-only">Experience</span>
            <select value={experience ?? ''} onChange={(e) => setExperience(e.target.value || null)}>
              <option value="">Experience</option>
              {EXPERIENCES.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <button type="submit" className="btn btn-primary">
            Find Trips
          </button>
        </form>

        <div className="row gap-10 items-stretch responsive-row">
          <div className="tile grow">
            <p className="bold muted" style={{ fontSize: 14 }}>
              Trip duration
            </p>
            <div className="row gap-8 wrap">
              {DURATIONS.map((d) => (
                <button key={d} type="button" className={`chip outline${duration === d ? ' selected' : ''}`} onClick={() => setDuration(duration === d ? null : d)}>
                  {d}
                </button>
              ))}
            </div>
          </div>
          <div className="tile grow">
            <p className="bold muted" style={{ fontSize: 14 }}>
              Experience type
            </p>
            <div className="row gap-8 wrap">
              {EXPERIENCES.map((x) => (
                <button key={x} type="button" className={`chip outline${experience === x ? ' selected' : ''}`} onClick={() => setExperience(experience === x ? null : x)}>
                  {x}
                </button>
              ))}
            </div>
          </div>
        </div>
        <Link to="/create/destination" className="link" style={{ fontSize: 17 }}>
          Have somewhere in mind? Create a trip
        </Link>
      </section>

      <section className="stack gap-16">
        <Link to="/discover" className="link h3" style={{ fontSize: 24 }}>
          Discover
        </Link>
        <div className="home-discover">
          {DISCOVER.map((d) => (
            <Link key={d.city} to="/discover" className="photo-card home-discover-card">
              <img className="bg" src={d.img} alt="" />
              <div className="content stack gap-4">
                <p className="bold" style={{ fontSize: 32 }}>
                  {d.city}
                </p>
                <p className="bold" style={{ fontSize: 20 }}>
                  {d.dates}
                </p>
              </div>
              <div className="content home-discover-people">
                <AvatarGroup srcs={d.people} overflow={1} />
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="stack gap-16">
        <h2 className="h3">Your upcoming trips</h2>
        <Link to="/my-trips" className="photo-card home-upcoming">
          <img className="bg" src={banff} alt="" style={{ objectPosition: '50% 30%' }} />
          <div className="content stack gap-8">
            <p className="bold" style={{ fontSize: 64 }}>
              Banff, AB
            </p>
            <p className="bold" style={{ fontSize: 32 }}>
              Dec 20, 2026 - Jan 1, 2027
            </p>
          </div>
          <svg className="content home-upcoming-arrow" width="48" height="48" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M8.6 16.6 13.2 12 8.6 7.4 10 6l6 6-6 6z" fill="currentColor" />
          </svg>
        </Link>
      </section>
    </div>
  );
}
