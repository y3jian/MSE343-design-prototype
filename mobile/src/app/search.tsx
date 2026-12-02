import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Icon } from '../components/Icon';
import { Sheet } from '../components/Overlays';
import { criteriaToQuery, SearchForm, type SearchCriteria } from '../components/SearchForm';
import { TripCard } from '../components/TripCard';
import { Button, Card, Chip, ChipScroller, Divider, go, Header, Row, Screen, Stack, T, tap } from '../components/ui';
import { ME } from '../data/trips';
import { shortDate, useTrips, type TripView } from '../state/store';
import { C } from '../theme';

const NEARBY_WORDS = ['montreal', 'mcgill', 'near', 'anywhere', 'quebec province'];

function matchesDestination(v: TripView, q: string) {
  const s = q.trim().toLowerCase();
  if (!s || NEARBY_WORDS.some((w) => s.includes(w))) return true;
  const hay = `${v.trip.title} ${v.trip.destination} ${v.trip.city}`.toLowerCase();
  return s
    .split(/[\s,]+/)
    .filter(Boolean)
    .every((w) => hay.includes(w));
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

const SORTS = [
  { id: 'match', label: 'Best match' },
  { id: 'price', label: 'Lowest price' },
  { id: 'date', label: 'Soonest' },
  { id: 'distance', label: 'Closest' },
] as const;

const filterTrips = (all: TripView[], c: SearchCriteria) =>
  all.filter(
    (v) =>
      matchesDestination(v, c.q) &&
      (!c.date || v.trip.date === c.date) &&
      v.perPerson <= c.budget &&
      (!c.duration || v.trip.duration === c.duration) &&
      (!c.exp || v.trip.experiences.includes(c.exp as never)),
  );

/* ---------------- 05 Search results (+ 05a empty state) ---------------- */
export default function SearchResults() {
  const params = useLocalSearchParams<{ q?: string; date?: string; budget?: string; duration?: string; exp?: string }>();
  const all = useTrips();
  const [sort, setSort] = useState<(typeof SORTS)[number]['id']>('match');
  const [editing, setEditing] = useState(false);

  const c: SearchCriteria = {
    q: params.q ?? '',
    date: params.date ?? '',
    budget: Number(params.budget ?? ME.budgetMax) || ME.budgetMax,
    duration: params.duration ?? '',
    exp: params.exp ?? '',
  };
  const apply = (next: SearchCriteria) => router.setParams({ q: next.q, date: next.date, budget: String(next.budget), duration: next.duration, exp: next.exp });

  const results = useMemo(() => {
    const sorted = filterTrips(all, c);
    if (sort === 'price') sorted.sort((a, b) => a.perPerson - b.perPerson);
    if (sort === 'date') sorted.sort((a, b) => a.trip.date.localeCompare(b.trip.date));
    if (sort === 'distance') sorted.sort((a, b) => a.trip.km - b.trip.km);
    if (sort === 'match') sorted.sort((a, b) => matchScore(b, c.budget) - matchScore(a, c.budget));
    return sorted;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [all, c.q, c.date, c.budget, c.duration, c.exp, sort]);

  // Active filters become removable chips (M3 §2.4)
  const chips: { key: keyof SearchCriteria; label: string }[] = [];
  if (c.q.trim()) chips.push({ key: 'q', label: c.q.trim() });
  if (c.date) chips.push({ key: 'date', label: shortDate(c.date) });
  if (c.budget < 2000) chips.push({ key: 'budget', label: `Up to $${c.budget}` });
  if (c.duration) chips.push({ key: 'duration', label: c.duration });
  if (c.exp) chips.push({ key: 'exp', label: c.exp });
  const without = (key: keyof SearchCriteria) => ({ ...c, [key]: key === 'budget' ? 2000 : '' }) as SearchCriteria;

  // For the empty state: which single filter is blocking results?
  const suggestions = chips.map((chip) => ({ ...chip, n: filterTrips(all, without(chip.key)).length })).filter((x) => x.n > 0);
  const empty = results.length === 0;

  return (
    <Screen
      header={
        <Header
          title="Search results"
          subtitle={criteriaToQuery(c) ? `${results.length} ${results.length === 1 ? 'trip' : 'trips'}` : undefined}
          right={
            <Pressable onPress={() => setEditing(true)} hitSlop={10} accessibilityLabel="Edit search" style={{ padding: 8 }}>
              <Icon name="search" size={22} />
            </Pressable>
          }
        />
      }
    >
      <Stack gap={6}>
        <T bold size={26} lh={1.2}>
          {empty ? 'No trips match just yet' : 'A little closer to your next adventure'}
        </T>
        <T muted size={15}>
          {empty ? 'Try loosening one filter, or organize the trip you wish existed.' : 'Trips that match your dates, budget and travel style.'}
        </T>
      </Stack>

      {chips.length > 0 && (
        <ChipScroller>
          {chips.map((chip) => (
            <Pressable
              key={chip.key}
              onPress={() => {
                tap();
                apply(without(chip.key));
              }}
              accessibilityLabel={`Remove filter ${chip.label}`}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: C.ink, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 100 }}
            >
              <T bold size={14} color="#fff">
                {chip.label}
              </T>
              <Icon name="x" size={14} color="#fff" />
            </Pressable>
          ))}
        </ChipScroller>
      )}

      {!empty && (
        <Stack gap={8}>
          <T bold muted size={13} style={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>
            Sort by
          </T>
          <ChipScroller>
            {SORTS.map((o) => (
              <Chip key={o.id} label={o.label} selected={sort === o.id} onPress={() => setSort(o.id)} />
            ))}
          </ChipScroller>
        </Stack>
      )}

      {empty ? (
        <Card>
          <T bold size={21} lh={1.3}>
            {c.q.trim() ? `No trips to ${c.q.trim()} meet all of these filters.` : 'No trips meet all of these filters.'}
          </T>
          {suggestions.length > 0 && (
            <Stack gap={10}>
              <T muted>Removing one filter would show:</T>
              {suggestions.map((sg) => (
                <Button key={sg.key} variant="secondary" onPress={() => apply(without(sg.key))}>
                  {`Remove “${sg.label}” · ${sg.n} ${sg.n === 1 ? 'trip' : 'trips'}`}
                </Button>
              ))}
            </Stack>
          )}
          <Divider />
          <T bold size={18}>
            Or organize the trip you wish existed.
          </T>
          <Row gap={10}>
            <Button to="/create/destination" style={{ flex: 1 }}>
              Create a trip
            </Button>
            <Button variant="secondary" onPress={() => go('/discover')} style={{ flex: 1 }}>
              Discover
            </Button>
          </Row>
        </Card>
      ) : (
        results.map((v) => <TripCard key={v.trip.id} view={v} budget={c.budget} sameDate={!!c.date} showDistance />)
      )}

      <Sheet open={editing} onClose={() => setEditing(false)}>
        <T bold size={22}>
          Edit search
        </T>
        <View>
          <SearchForm
            key={criteriaToQuery(c)}
            initial={c}
            onSubmit={(next) => {
              setEditing(false);
              apply(next);
            }}
          />
        </View>
      </Sheet>
    </Screen>
  );
}
