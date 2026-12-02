import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AppNav } from '../components/AppNav';
import { Icon } from '../components/Icon';
import { Modal } from '../components/Modal';
import { useToast } from '../components/Toast';
import { Avatar, Button } from '../components/ui';
import { PHOTO_LIBRARY, POSTS, perPersonCost, type Post, type PostComment, type PostKind } from '../data/posts';
import { ME, PEOPLE } from '../data/trips';
import { useTrips } from '../state/store';
import { criteriaToQuery } from './Home';
import './Feed.css';

/* ---------------- Feed state (likes, saves, comments, own posts) — kept for the browser session ---------------- */
export const FEED_KEY = 'travelbuddy-feed';
interface FeedState {
  liked: string[];
  saved: string[];
  comments: Record<string, PostComment[]>;
  mine: Post[];
}
const EMPTY: FeedState = { liked: [], saved: [], comments: {}, mine: [] };

function useFeed() {
  const [s, setS] = useState<FeedState>(() => {
    try {
      return { ...EMPTY, ...JSON.parse(sessionStorage.getItem(FEED_KEY) ?? '{}') };
    } catch {
      return EMPTY;
    }
  });
  useEffect(() => {
    try {
      sessionStorage.setItem(FEED_KEY, JSON.stringify(s));
    } catch {
      /* storage unavailable */
    }
  }, [s]);
  const toggle = (key: 'liked' | 'saved', id: string) =>
    setS((p) => ({ ...p, [key]: p[key].includes(id) ? p[key].filter((x) => x !== id) : [...p[key], id] }));
  return {
    state: s,
    toggleLike: (id: string) => toggle('liked', id),
    like: (id: string) => setS((p) => (p.liked.includes(id) ? p : { ...p, liked: [...p.liked, id] })),
    toggleSave: (id: string) => toggle('saved', id),
    addComment: (id: string, text: string) =>
      setS((p) => ({ ...p, comments: { ...p.comments, [id]: [...(p.comments[id] ?? []), { id: `me-${Date.now()}`, author: ME.id, text, ago: 'now' }] } })),
    addPost: (post: Post) => setS((p) => ({ ...p, mine: [post, ...p.mine] })),
  };
}

/** What the explorer was opened on: a hashtag or a place. */
type Seed = { type: 'tag' | 'place'; value: string };

const person = (id: string) => (id === ME.id ? { name: ME.name, initial: ME.initial, program: 'McGill University' } : PEOPLE[id] ?? { name: 'Student', initial: '?', program: '' });
/** Find trips (search results) pre-filled with this post's place. */
export const findTripsUrl = (p: Post) => `/search?${criteriaToQuery({ q: p.search ?? p.place, date: '', budget: ME.budgetMax, duration: '', exp: '' })}`;

const compact = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n));

/* ---------------- Filters ---------------- */
const FILTERS = ['For you', 'Day trips', 'Weekends', 'Under $60', 'Outdoors', 'Culture', 'Food'] as const;
type Filter = (typeof FILTERS)[number];
function matches(p: Post, f: Filter) {
  switch (f) {
    case 'Day trips':
      return p.kind === 'Day trip';
    case 'Weekends':
      return p.kind === 'Weekend';
    case 'Under $60':
      return perPersonCost(p) < 60;
    case 'Outdoors':
    case 'Culture':
    case 'Food':
      return p.tags.includes(f);
    default:
      return true;
  }
}

/* ---------------- Page ---------------- */
export function Discover() {
  const feed = useFeed();
  const toast = useToast();
  const [filter, setFilter] = useState<Filter>('For you');
  const [seed, setSeed] = useState<Seed | null>(null);
  const [composing, setComposing] = useState(false);

  const all = useMemo(() => [...feed.state.mine, ...POSTS], [feed.state.mine]);
  const shown = all.filter((p) => matches(p, filter));
  const trending = useMemo(() => [...POSTS].sort((a, b) => b.likes - a.likes).slice(0, 5), []);

  return (
    <div className="page">
      <AppNav active="Discover" />
      <header className="feed-head">
        <div className="stack gap-8">
          <p className="eyebrow">Discover · Trip stories</p>
          <h1 className="h1">See where students actually went</h1>
          <p className="lead">Real trips from McGill students: the photos, the plan and what it really cost. Like one? Copy it or join the next one.</p>
        </div>
        <Button onClick={() => setComposing(true)}>
          <Icon name="camera" size={18} /> Share your trip
        </Button>
      </header>

      <div className="feed-filters" role="toolbar" aria-label="Filter stories">
        {FILTERS.map((f) => (
          <button key={f} type="button" className={`chip dark${filter === f ? ' selected' : ''}`} aria-pressed={filter === f} onClick={() => setFilter(f)}>
            {f}
          </button>
        ))}
      </div>

      <div className="feed-layout">
        <main className="feed-col" aria-label="Trip stories">
          {shown.length ? (
            shown.map((p) => (
              <PostCard
                key={p.id}
                post={p}
                liked={feed.state.liked.includes(p.id)}
                saved={feed.state.saved.includes(p.id)}
                extraComments={feed.state.comments[p.id] ?? []}
                onLike={() => feed.toggleLike(p.id)}
                onDoubleLike={() => feed.like(p.id)}
                onSave={() => {
                  feed.toggleSave(p.id);
                  toast(feed.state.saved.includes(p.id) ? 'Removed from saved' : 'Saved to your trip ideas');
                }}
                onShare={() => {
                  navigator.clipboard?.writeText(`${location.origin}/discover#${p.id}`).catch(() => {});
                  toast('Link copied');
                }}
                onComment={(t) => feed.addComment(p.id, t)}
                onPlace={() => setSeed({ type: 'place', value: p.place })}
                onTag={(t) => setSeed({ type: 'tag', value: t })}
              />
            ))
          ) : (
            <div className="card feed-empty">
              <p className="h4">No stories match yet</p>
              <p className="muted">Try another filter, or be the first to share one.</p>
              <div>
                <Button variant="secondary" onClick={() => setFilter('For you')}>
                  Show all stories
                </Button>
              </div>
            </div>
          )}
        </main>

        <aside className="feed-side" aria-label="Trending places">
          <section className="card feed-side-card">
            <h2 className="h4">Trending places</h2>
            <ol className="trending">
              {trending.map((p, i) => (
                <li key={p.id}>
                  <button type="button" onClick={() => setSeed({ type: 'place', value: p.place })} className="trending-row">
                    <span className="trending-rank">{i + 1}</span>
                    <img src={p.photos[0]} alt="" />
                    <span className="stack grow" style={{ gap: 2 }}>
                      <span className="bold">{p.place}</span>
                      <span className="caption">
                        {p.km} km · from CAD ${perPersonCost(p)}
                      </span>
                    </span>
                    <span className="caption row gap-4">
                      <Icon name="heart" size={13} filled /> {compact(p.likes)}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </section>
          <section className="feed-side-cta">
            <p className="h4">Been somewhere good?</p>
            <p>Post your photos, plan and costs so the next group can do it too.</p>
            <Button variant="secondary" onClick={() => setComposing(true)}>
              Share your trip
            </Button>
          </section>
          <p className="caption">Photos: Wikimedia Commons (see assets credits).</p>
        </aside>
      </div>

      <TagExplorer
        seed={seed}
        posts={all}
        onClose={() => setSeed(null)}
        onSeed={setSeed}
        onOpenPost={(id) => {
          setSeed(null);
          setFilter('For you');
          setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
        }}
      />

      <Composer
        open={composing}
        onClose={() => setComposing(false)}
        onPost={(p) => {
          feed.addPost(p);
          setComposing(false);
          setFilter('For you');
          toast('Your trip story is live');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </div>
  );
}

/* ---------------- Post card ---------------- */
type Tab = 'itinerary' | 'budget' | 'comments';

function PostCard(props: {
  post: Post;
  liked: boolean;
  saved: boolean;
  extraComments: PostComment[];
  onLike: () => void;
  onDoubleLike: () => void;
  onSave: () => void;
  onShare: () => void;
  onComment: (text: string) => void;
  onPlace: () => void;
  onTag: (tag: string) => void;
}) {
  const { post: p, liked, saved, extraComments } = props;
  const author = person(p.author);
  const [slide, setSlide] = useState(0);
  const [tab, setTab] = useState<Tab | null>(null);
  const [burst, setBurst] = useState(0);
  const [draft, setDraft] = useState('');
  const commentInput = useRef<HTMLInputElement>(null);
  const comments = [...p.comments, ...extraComments];
  const total = perPersonCost(p);
  const within = total <= ME.budgetMax;

  const openComments = () => {
    setTab('comments');
    setTimeout(() => commentInput.current?.focus(), 50);
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const t = draft.trim();
    if (!t) return;
    props.onComment(t);
    setDraft('');
  };

  return (
    <article className="post" id={p.id} aria-labelledby={`${p.id}-title`}>
      <header className="post-head">
        <Avatar initials={author.initial} />
        <div className="stack grow" style={{ gap: 2 }}>
          <p className="bold" id={`${p.id}-title`}>
            {author.name} <span className="muted post-ago">· {p.ago}</span>
          </p>
          <button type="button" className="post-place" onClick={props.onPlace} title={`See trips like ${p.place}`}>
            <Icon name="pin" size={14} /> {p.place}, {p.region}
          </button>
        </div>
        <span className="tag tag-neutral">
          {p.kind} · {p.when}
        </span>
      </header>

      <div className="post-media" onDoubleClick={() => { props.onDoubleLike(); setBurst((b) => b + 1); }}>
        <div className="post-track" style={{ transform: `translateX(-${slide * 100}%)` }}>
          {p.photos.map((src, i) => (
            <img key={src} src={src} alt={`${p.place}, photo ${i + 1} of ${p.photos.length}`} loading="lazy" draggable={false} />
          ))}
        </div>
        {burst > 0 && (
          <span key={burst} className="post-burst" aria-hidden="true">
            <Icon name="heart" size={96} filled />
          </span>
        )}
        <div className="post-price">
          <strong>CAD ${total}</strong> / person · {p.groupSize} people
        </div>
        {p.photos.length > 1 && (
          <>
            {slide > 0 && (
              <button type="button" className="post-nav prev" onClick={() => setSlide(slide - 1)} aria-label="Previous photo">
                <Icon name="chevronLeft" size={20} />
              </button>
            )}
            {slide < p.photos.length - 1 && (
              <button type="button" className="post-nav next" onClick={() => setSlide(slide + 1)} aria-label="Next photo">
                <Icon name="chevronRight" size={20} />
              </button>
            )}
            <div className="post-dots" aria-hidden="true">
              {p.photos.map((_, i) => (
                <span key={i} className={i === slide ? 'on' : ''} />
              ))}
            </div>
          </>
        )}
        <div className="post-rail">
          <button type="button" className={`rail-btn${liked ? ' liked' : ''}`} onClick={props.onLike} aria-pressed={liked} aria-label={liked ? 'Unlike' : 'Like'}>
            <Icon name="heart" size={26} filled={liked} />
            <span>{compact(p.likes + (liked ? 1 : 0))}</span>
          </button>
          <button type="button" className="rail-btn" onClick={openComments} aria-label="Comments">
            <Icon name="message" size={26} />
            <span>{comments.length}</span>
          </button>
          <button type="button" className={`rail-btn${saved ? ' saved' : ''}`} onClick={props.onSave} aria-pressed={saved} aria-label={saved ? 'Unsave' : 'Save'}>
            <Icon name="bookmark" size={26} filled={saved} />
            <span>{compact(p.saves + (saved ? 1 : 0))}</span>
          </button>
          <button type="button" className="rail-btn" onClick={props.onShare} aria-label="Share">
            <Icon name="share" size={24} />
            <span>Share</span>
          </button>
        </div>
      </div>

      <div className="post-body">
        <p className="post-caption">
          <strong>{author.name.split(' ')[0]}</strong> {p.caption}
        </p>
        <div className="row gap-8 wrap">
          {p.tags.map((t) => (
            <button key={t} type="button" className="post-hashtag" onClick={() => props.onTag(t)} title={`See trips tagged ${t}`}>
              #{t.replace(/\s+/g, '')}
            </button>
          ))}
        </div>

        <div className="post-tabs" role="tablist" aria-label="Trip details">
          {(
            [
              ['itinerary', 'route', `Itinerary · ${p.itinerary.length} stops`],
              ['budget', 'wallet', `Budget · $${total}`],
              ['comments', 'message', `Comments · ${comments.length}`],
            ] as const
          ).map(([id, icon, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              className={`post-tab${tab === id ? ' active' : ''}`}
              onClick={() => (id === 'comments' ? (tab === id ? setTab(null) : openComments()) : setTab(tab === id ? null : id))}
            >
              <Icon name={icon} size={16} /> {label}
            </button>
          ))}
        </div>

        {tab === 'itinerary' && (
          <div className="post-panel" role="tabpanel">
            <ol className="timeline">
              {p.itinerary.map((s) => (
                <li key={s.time + s.title}>
                  <span className="timeline-time">{s.time}</span>
                  <span className="stack" style={{ gap: 2 }}>
                    <span className="bold">{s.title}</span>
                    {s.note && <span className="caption">{s.note}</span>}
                  </span>
                </li>
              ))}
            </ol>
            {p.tip && (
              <p className="post-tip">
                <Icon name="bulb" size={16} /> <span>{p.tip}</span>
              </p>
            )}
          </div>
        )}

        {tab === 'budget' && (
          <div className="post-panel" role="tabpanel">
            <ul className="budget-list">
              {p.costs.map((c) => (
                <li key={c.label}>
                  <span className="row between">
                    <span>{c.label}</span>
                    <span className="bold">${c.amount}</span>
                  </span>
                  <span className="budget-bar">
                    <span style={{ width: `${(c.amount / total) * 100}%` }} />
                  </span>
                </li>
              ))}
            </ul>
            <div className="row between budget-total">
              <span>Total per person</span>
              <span>CAD ${total}</span>
            </div>
            <span className={`tag ${within ? 'tag-success' : 'tag-warn'}`}>
              {within ? `Within your $${ME.budgetMax} budget` : `$${total - ME.budgetMax} over your $${ME.budgetMax} budget`}
            </span>
          </div>
        )}

        {tab === 'comments' && (
          <div className="post-panel" role="tabpanel">
            {comments.length ? (
              <ul className="comments">
                {comments.map((c) => {
                  const who = person(c.author);
                  return (
                    <li key={c.id}>
                      <Avatar initials={who.initial} size="sm" />
                      <p>
                        <strong>{who.name}</strong> {c.text}
                        <span className="caption"> · {c.ago}</span>
                      </p>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="muted">No comments yet. Ask {author.name.split(' ')[0]} something!</p>
            )}
            <form className="comment-form" onSubmit={submit}>
              <Avatar initials={ME.initial} size="sm" />
              <input ref={commentInput} className="input" placeholder="Add a comment…" value={draft} onChange={(e) => setDraft(e.target.value)} aria-label="Add a comment" />
              <button type="submit" className="comment-send" disabled={!draft.trim()} aria-label="Post comment">
                <Icon name="send" size={18} />
              </button>
            </form>
          </div>
        )}

        <div className="post-actions">
          <Button to={findTripsUrl(p)}>
            <Icon name="search" size={16} /> Find trips to {p.search ?? p.place}
          </Button>
          {p.author !== ME.id && (
            <Button variant="neutral" to="/messages">
              Message {author.name.split(' ')[0]}
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}

/* ---------------- Share-your-trip composer ---------------- */
function Composer({ open, onClose, onPost }: { open: boolean; onClose: () => void; onPost: (p: Post) => void }) {
  const [photo, setPhoto] = useState(PHOTO_LIBRARY[0]?.src ?? '');
  const [placeName, setPlaceName] = useState('');
  const [region, setRegion] = useState('');
  const [kind, setKind] = useState<PostKind>('Day trip');
  const [caption, setCaption] = useState('');
  const [stops, setStops] = useState('');
  const [cost, setCost] = useState('');
  const ok = placeName.trim() && caption.trim() && Number(cost) > 0;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!ok) return;
    const itinerary = stops
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .map((l, i) => {
        const m = l.match(/^(\d{1,2}[:h]\d{2}|\w{3} \d{1,2}:\d{2})\s*[-–·]?\s*(.*)$/);
        return m ? { time: m[1], title: m[2] } : { time: `Stop ${i + 1}`, title: l };
      });
    onPost({
      id: `mine-${Date.now()}`,
      author: ME.id,
      place: placeName.trim(),
      region: region.trim() || 'Québec',
      km: 0,
      when: 'Recently',
      ago: 'now',
      kind,
      groupSize: 1,
      photos: [photo],
      caption: caption.trim(),
      tags: [kind === 'Day trip' ? 'DayTrip' : 'Weekend'],
      likes: 0,
      saves: 0,
      itinerary: itinerary.length ? itinerary : [{ time: 'Day 1', title: `Explored ${placeName.trim()}` }],
      costs: [{ label: 'Total spent', amount: Math.round(Number(cost)) }],
      comments: [],
    });
    setPlaceName('');
    setRegion('');
    setCaption('');
    setStops('');
    setCost('');
  };

  return (
    <Modal open={open} onClose={onClose} labelledBy="composer-title" width={640}>
      <form className="stack gap-16" onSubmit={submit}>
        <div className="row between">
          <h2 id="composer-title" className="h3">
            Share your trip
          </h2>
          <button type="button" className="comment-send" onClick={onClose} aria-label="Close">
            <Icon name="x" size={20} />
          </button>
        </div>
        <fieldset className="stack gap-8" style={{ border: 0, padding: 0, margin: 0 }}>
          <legend className="label" style={{ marginBottom: 8 }}>
            Cover photo
          </legend>
          <div className="photo-pick">
            {PHOTO_LIBRARY.map((p) => (
              <button key={p.src} type="button" className={photo === p.src ? 'on' : ''} aria-pressed={photo === p.src} onClick={() => setPhoto(p.src)} title={p.label}>
                <img src={p.src} alt={p.label} />
              </button>
            ))}
          </div>
        </fieldset>
        <div className="row gap-12 responsive-row">
          <label className="field grow">
            <span className="label">Place</span>
            <input className="input" placeholder="e.g. Mont-Tremblant" value={placeName} onChange={(e) => setPlaceName(e.target.value)} required />
          </label>
          <label className="field grow">
            <span className="label">Region</span>
            <input className="input" placeholder="e.g. Laurentides, QC" value={region} onChange={(e) => setRegion(e.target.value)} />
          </label>
        </div>
        <div className="row gap-12 responsive-row">
          <label className="field grow">
            <span className="label">Trip length</span>
            <select className="input" value={kind} onChange={(e) => setKind(e.target.value as PostKind)}>
              <option>Day trip</option>
              <option>Weekend</option>
            </select>
          </label>
          <label className="field grow">
            <span className="label">Total spent per person (CAD)</span>
            <input className="input" inputMode="numeric" placeholder="e.g. 65" value={cost} onChange={(e) => setCost(e.target.value.replace(/[^\d.]/g, ''))} required />
          </label>
        </div>
        <label className="field">
          <span className="label">Caption</span>
          <textarea className="input" rows={3} placeholder="What made it worth it?" value={caption} onChange={(e) => setCaption(e.target.value)} required style={{ minHeight: 84 }} />
        </label>
        <label className="field">
          <span className="label">Itinerary (one stop per line, optional)</span>
          <textarea className="input" rows={3} placeholder={'9:00 Train from Montreal\n11:00 Summit hike\n16:00 Head home'} value={stops} onChange={(e) => setStops(e.target.value)} style={{ minHeight: 84 }} />
        </label>
        <div className="row gap-12" style={{ justifyContent: 'flex-end' }}>
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={!ok}>
            Post story
          </Button>
        </div>
        <p className="caption">
          Stories are visible to McGill students on TravelBuddy. <Link to="/profile-setup">Edit your profile</Link>
        </p>
      </form>
    </Modal>
  );
}

/* ---------------- Tag explorer: tap a #tag or a place → similar trips, filterable ---------------- */
type Len = 'Any' | 'Day trip' | 'Weekend';
type Dist = 0 | 100 | 200;
type Sort = 'Best match' | 'Most liked' | 'Cheapest' | 'Closest';

function TagExplorer({ seed, posts, onClose, onSeed, onOpenPost }: { seed: Seed | null; posts: Post[]; onClose: () => void; onSeed: (s: Seed) => void; onOpenPost: (id: string) => void }) {
  const trips = useTrips();
  const [maxCost, setMaxCost] = useState(200);
  const [len, setLen] = useState<Len>('Any');
  const [dist, setDist] = useState<Dist>(0);
  const [sort, setSort] = useState<Sort>('Best match');

  // Reset filters whenever a new tag/place is opened.
  useEffect(() => {
    setMaxCost(200);
    setLen('Any');
    setDist(0);
    setSort('Best match');
  }, [seed?.type, seed?.value]);

  /** Tags that define "the same kind of trip": the tag itself, or every tag used by posts at that place. */
  const seedTags = useMemo(() => {
    if (!seed) return [] as string[];
    if (seed.type === 'tag') return [seed.value];
    return [...new Set(posts.filter((p) => p.place === seed.value).flatMap((p) => p.tags))];
  }, [seed, posts]);

  const scored = useMemo(() => {
    if (!seed) return [];
    return posts
      .map((p) => {
        const shared = p.tags.filter((t) => seedTags.includes(t));
        const samePlace = seed.type === 'place' && p.place === seed.value;
        return { p, shared, samePlace, score: (samePlace ? 10 : 0) + shared.length };
      })
      .filter((x) => x.score > 0);
  }, [seed, seedTags, posts]);

  const pass = (cost: number, kind: string, km: number) => cost <= maxCost && (len === 'Any' || kind === len) && (!dist || km <= dist);
  const results = scored
    .filter((x) => pass(perPersonCost(x.p), x.p.kind, x.p.km))
    .sort((a, b) =>
      sort === 'Most liked' ? b.p.likes - a.p.likes : sort === 'Cheapest' ? perPersonCost(a.p) - perPersonCost(b.p) : sort === 'Closest' ? a.p.km - b.p.km : b.score - a.score || b.p.likes - a.p.likes,
    );

  const placeWords = seed?.type === 'place' ? seed.value.toLowerCase().split(/[\s-]+/).filter((w) => w.length > 3) : [];
  const openTrips = trips.filter(
    (v) =>
      (v.trip.experiences.some((e) => seedTags.includes(e)) || placeWords.some((w) => v.trip.destination.toLowerCase().includes(w) || v.trip.title.toLowerCase().includes(w))) &&
      pass(v.perPerson, v.trip.duration, v.trip.km),
  );

  const related = [...new Set(scored.flatMap((x) => x.p.tags))].filter((t) => !(seed?.type === 'tag' && t === seed.value)).slice(0, 8);
  const title = seed ? (seed.type === 'tag' ? `#${seed.value.replace(/\s+/g, '')}` : seed.value) : '';

  return (
    <Modal open={!!seed} onClose={onClose} labelledBy="explorer-title" width={820}>
      <div className="stack gap-16">
        <div className="row between items-start gap-16">
          <div className="stack gap-4">
            <p className="eyebrow">{seed?.type === 'place' ? 'Trips like this place' : 'Trips with this tag'}</p>
            <h2 id="explorer-title" className="h2 row gap-8">
              {seed?.type === 'place' && <Icon name="pin" size={24} />} {title}
            </h2>
            <p className="muted">
              {results.length} {results.length === 1 ? 'story' : 'stories'} · {openTrips.length} open {openTrips.length === 1 ? 'trip' : 'trips'} you can join
            </p>
          </div>
          <button type="button" className="comment-send" onClick={onClose} aria-label="Close">
            <Icon name="x" size={20} />
          </button>
        </div>

        <div className="explorer-filters">
          <label className="field">
            <span className="label">
              Max per person: <span className="explorer-val">CAD ${maxCost}</span>
            </span>
            <input type="range" min={20} max={200} step={5} value={maxCost} onChange={(e) => setMaxCost(Number(e.target.value))} />
          </label>
          <div className="field">
            <span className="label">Length</span>
            <div className="row gap-8 wrap">
              {(['Any', 'Day trip', 'Weekend'] as Len[]).map((l) => (
                <button key={l} type="button" className={`chip dark${len === l ? ' selected' : ''}`} aria-pressed={len === l} onClick={() => setLen(l)}>
                  {l}
                </button>
              ))}
            </div>
          </div>
          <div className="field">
            <span className="label">Distance from McGill</span>
            <div className="row gap-8 wrap">
              {([0, 100, 200] as Dist[]).map((d) => (
                <button key={d} type="button" className={`chip dark${dist === d ? ' selected' : ''}`} aria-pressed={dist === d} onClick={() => setDist(d)}>
                  {d ? `< ${d} km` : 'Any'}
                </button>
              ))}
            </div>
          </div>
          <label className="field">
            <span className="label">Sort</span>
            <select className="input" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
              {(['Best match', 'Most liked', 'Cheapest', 'Closest'] as Sort[]).map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
        </div>

        {related.length > 0 && (
          <div className="row gap-8 wrap">
            <span className="caption">Related:</span>
            {related.map((t) => (
              <button key={t} type="button" className="post-hashtag" onClick={() => onSeed({ type: 'tag', value: t })}>
                #{t.replace(/\s+/g, '')}
              </button>
            ))}
          </div>
        )}

        {openTrips.length > 0 && (
          <section className="stack gap-8">
            <h3 className="label">Open trips you can join</h3>
            <div className="explorer-trips">
              {openTrips.map((v) => (
                <Link key={v.trip.id} to={`/trips/${v.trip.id}`} className="explorer-trip">
                  {v.trip.image && <img src={v.trip.image} alt="" />}
                  <span className="stack grow" style={{ gap: 2 }}>
                    <span className="bold">{v.trip.title}</span>
                    <span className="caption">
                      {v.trip.shortDate} · {v.trip.km} km · {v.spotsLeft} {v.spotsLeft === 1 ? 'place' : 'places'} left
                    </span>
                  </span>
                  <span className="bold explorer-price">CAD ${Math.round(v.perPerson)}</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="stack gap-8">
          <h3 className="label">Stories with a similar plan</h3>
          {results.length ? (
            <ul className="explorer-list">
              {results.map(({ p, shared, samePlace }) => {
                const a = person(p.author);
                return (
                  <li key={p.id} className="explorer-item">
                    <img src={p.photos[0]} alt="" />
                    <div className="stack gap-8 grow">
                      <div className="row between gap-8 wrap">
                        <p className="bold">
                          {p.place} <span className="caption">· by {a.name}</span>
                        </p>
                        <span className="bold explorer-price">CAD ${perPersonCost(p)}</span>
                      </div>
                      <p className="caption">
                        {p.kind} · {p.km ? `${p.km} km` : 'Distance n/a'} · <Icon name="heart" size={12} filled /> {compact(p.likes)}
                      </p>
                      <ol className="explorer-stops" aria-label="Itinerary preview">
                        {p.itinerary.slice(0, 4).map((s) => (
                          <li key={s.time + s.title}>{s.title}</li>
                        ))}
                        {p.itinerary.length > 4 && <li className="more">+{p.itinerary.length - 4} more</li>}
                      </ol>
                      <div className="row gap-8 wrap">
                        {samePlace && <span className="tag tag-success">Same place</span>}
                        {shared.map((t) => (
                          <span key={t} className="tag tag-neutral">
                            #{t.replace(/\s+/g, '')}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="explorer-cta">
                      <Button variant="neutral" onClick={() => onOpenPost(p.id)}>
                        View story
                      </Button>
                      <Button variant="primary" to={findTripsUrl(p)}>
                        Find trips
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="muted">Nothing matches these filters. Try a higher budget or any length.</p>
          )}
        </section>
      </div>
    </Modal>
  );
}
