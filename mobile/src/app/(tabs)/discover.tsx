import * as Clipboard from 'expo-clipboard';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, FlatList, Pressable, ScrollView, StyleSheet, TextInput, useWindowDimensions, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { Icon, type IconName } from '../../components/Icon';
import { PageSheet, useToast } from '../../components/Overlays';
import { criteriaToQuery, DEFAULT_CRITERIA } from '../../components/SearchForm';
import { Avatar, Button, Chip, ChipScroller, Field, go, Row, Segmented, Stack, T, TabTitle, Tag, tap } from '../../components/ui';
import { PHOTO_LIBRARY, POSTS, perPersonCost, type Post, type PostComment, type PostKind } from '../../data/posts';
import { ME, PEOPLE } from '../../data/trips';
import { useFeed, useTrips } from '../../state/store';
import { C, F, R, shadow } from '../../theme';

/** What the explorer was opened on: a hashtag or a place. */
type Seed = { type: 'tag' | 'place'; value: string };

const person = (id: string) => (id === ME.id ? { name: ME.name, initial: ME.initial } : (PEOPLE[id] ?? { name: 'Student', initial: '?' }));
/** Search results pre-filled with this post's place. */
const findTripsUrl = (p: Post) => `/search?${criteriaToQuery({ ...DEFAULT_CRITERIA, q: p.search ?? p.place })}`;
const compact = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n));
const hashtag = (t: string) => `#${t.replace(/\s+/g, '')}`;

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

/* ---------------- Screen ---------------- */
export default function Discover() {
  const feed = useFeed();
  const toast = useToast();
  const listRef = useRef<FlatList<Post>>(null);
  const [filter, setFilter] = useState<Filter>('For you');
  const [seed, setSeed] = useState<Seed | null>(null);
  const [composing, setComposing] = useState(false);

  const all = useMemo(() => [...feed.state.mine, ...POSTS], [feed.state.mine]);
  const shown = all.filter((p) => matches(p, filter));
  const trending = useMemo(() => [...POSTS].sort((a, b) => b.likes - a.likes).slice(0, 5), []);

  const header = (
    <Stack gap={16} style={{ paddingBottom: 8 }}>
      <ChipScroller>
        {FILTERS.map((f) => (
          <Chip key={f} dark label={f} selected={filter === f} onPress={() => setFilter(f)} />
        ))}
      </ChipScroller>
      {filter === 'For you' && (
        <Stack gap={10}>
          <T bold size={17}>
            Trending places
          </T>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -16 }} contentContainerStyle={{ gap: 10, paddingHorizontal: 16 }}>
            {trending.map((p, i) => (
              <Pressable
                key={p.id}
                onPress={() => {
                  tap();
                  setSeed({ type: 'place', value: p.place });
                }}
                style={s.trend}
              >
                <Image source={p.photos[0]} style={StyleSheet.absoluteFill} contentFit="cover" />
                <LinearGradient colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.75)']} style={StyleSheet.absoluteFill} />
                <View style={s.rank}>
                  <T bold size={12} color="#fff">
                    {i + 1}
                  </T>
                </View>
                <View style={{ marginTop: 'auto', padding: 10 }}>
                  <T bold size={14} color="#fff" numberOfLines={1}>
                    {p.place}
                  </T>
                  <T size={12} color="rgba(255,255,255,0.85)">
                    {p.km} km · from ${perPersonCost(p)}
                  </T>
                </View>
              </Pressable>
            ))}
          </ScrollView>
        </Stack>
      )}
    </Stack>
  );

  return (
    <View style={{ flex: 1, backgroundColor: C.page }}>
      <TabTitle
        eyebrow="Discover"
        title="Trip stories"
        lead="Photos, itineraries and costs from trips McGill students have taken."
        right={
          <Pressable onPress={() => setComposing(true)} style={s.shareBtn} accessibilityLabel="Share your trip">
            <Icon name="camera" size={20} color="#fff" />
          </Pressable>
        }
      />
      <FlatList
        ref={listRef}
        data={shown}
        keyExtractor={(p) => p.id}
        contentContainerStyle={{ padding: 16, gap: 24, paddingBottom: 40 }}
        ListHeaderComponent={header}
        keyboardShouldPersistTaps="handled"
        onScrollToIndexFailed={({ index, averageItemLength }) => {
          listRef.current?.scrollToOffset({ offset: averageItemLength * index, animated: false });
          setTimeout(() => listRef.current?.scrollToIndex({ index, viewOffset: 8 }), 120);
        }}
        ListEmptyComponent={
          <View style={{ backgroundColor: C.surface, borderRadius: R.xl, padding: 20, gap: 10 }}>
            <T bold size={20}>
              No stories match yet
            </T>
            <T muted>Try another filter, or be the first to share one.</T>
            <Button variant="secondary" onPress={() => setFilter('For you')}>
              Show all stories
            </Button>
          </View>
        }
        ListFooterComponent={
          <View style={s.footerCta}>
            <T bold size={20} color="#fff">
              Been somewhere good?
            </T>
            <T color="rgba(255,255,255,0.9)">Post your photos, plan and costs so the next group can do it too.</T>
            <Button variant="light" icon="camera" onPress={() => setComposing(true)} style={{ alignSelf: 'flex-start' }}>
              Share your trip
            </Button>
            <T size={12} color="rgba(255,255,255,0.75)">
              Photos: Wikimedia Commons (see assets/posts/CREDITS.md).
            </T>
          </View>
        }
        renderItem={({ item: p }) => (
          <PostCard
            post={p}
            liked={feed.state.liked.includes(p.id)}
            saved={feed.state.saved.includes(p.id)}
            extraComments={feed.state.comments[p.id] ?? []}
            onLike={() => feed.toggleLike(p.id)}
            onDoubleLike={() => feed.like(p.id)}
            onSave={() => {
              toast(feed.state.saved.includes(p.id) ? 'Removed from saved' : 'Saved to your trip ideas');
              feed.toggleSave(p.id);
            }}
            onShare={() => {
              Clipboard.setStringAsync(`https://travelbuddy.app/discover/${p.id}`).catch(() => {});
              toast('Link copied');
            }}
            onComment={(t) => feed.addComment(p.id, t)}
            onPlace={() => setSeed({ type: 'place', value: p.place })}
            onTag={(t) => setSeed({ type: 'tag', value: t })}
          />
        )}
      />

      <TagExplorer
        seed={seed}
        posts={all}
        onClose={() => setSeed(null)}
        onSeed={setSeed}
        onOpenPost={(id) => {
          setSeed(null);
          setFilter('For you');
          const index = all.findIndex((p) => p.id === id);
          setTimeout(() => listRef.current?.scrollToIndex({ index: Math.max(0, index), viewOffset: 8 }), 350);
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
          setTimeout(() => listRef.current?.scrollToOffset({ offset: 0, animated: true }), 350);
        }}
      />
    </View>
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
  const { width } = useWindowDimensions();
  const mediaW = width - 32;
  const [slide, setSlide] = useState(0);
  const [tab, setTab] = useState<Tab | null>(null);
  const [draft, setDraft] = useState('');
  const lastTap = useRef(0);
  const burst = useRef(new Animated.Value(0)).current;
  const comments = [...p.comments, ...extraComments];
  const total = perPersonCost(p);
  const within = total <= ME.budgetMax;

  const onMediaPress = () => {
    const now = Date.now();
    if (now - lastTap.current < 280) {
      props.onDoubleLike();
      tap();
      burst.setValue(0);
      Animated.sequence([
        Animated.spring(burst, { toValue: 1, useNativeDriver: true, speed: 20, bounciness: 12 }),
        Animated.timing(burst, { toValue: 0, duration: 260, delay: 300, useNativeDriver: true }),
      ]).start();
    }
    lastTap.current = now;
  };
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => setSlide(Math.round(e.nativeEvent.contentOffset.x / mediaW));
  const submit = () => {
    const t = draft.trim();
    if (!t) return;
    props.onComment(t);
    setDraft('');
  };

  const rail: { icon: IconName; label: string; on?: boolean; onPress: () => void; a11y: string }[] = [
    { icon: 'heart', label: compact(p.likes + (liked ? 1 : 0)), on: liked, onPress: props.onLike, a11y: liked ? 'Unlike' : 'Like' },
    { icon: 'message', label: String(comments.length), onPress: () => setTab(tab === 'comments' ? null : 'comments'), a11y: 'Comments' },
    { icon: 'bookmark', label: compact(p.saves + (saved ? 1 : 0)), on: saved, onPress: props.onSave, a11y: saved ? 'Unsave' : 'Save' },
    { icon: 'share', label: 'Share', onPress: props.onShare, a11y: 'Share' },
  ];

  return (
    <View style={s.post}>
      <Row gap={12} style={{ padding: 14 }}>
        <Avatar initials={author.initial} ring />
        <Stack gap={1} style={{ flex: 1 }}>
          <T bold numberOfLines={1}>
            {author.name}
            <T muted size={14}>{`  · ${p.ago}`}</T>
          </T>
          <Pressable onPress={props.onPlace} hitSlop={6} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Icon name="pin" size={13} color={C.accent} />
            <T bold size={13} color={C.accent} numberOfLines={1} style={{ flexShrink: 1 }}>
              {p.place}, {p.region}
            </T>
          </Pressable>
        </Stack>
        <Tag>{`${p.kind} · ${p.when}`}</Tag>
      </Row>

      <View style={{ width: mediaW, aspectRatio: 4 / 5, backgroundColor: C.ink }}>
        <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={onScroll} scrollEnabled={p.photos.length > 1}>
          {p.photos.map((src, i) => (
            <Pressable key={i} onPress={onMediaPress} accessibilityLabel={`${p.place}, photo ${i + 1} of ${p.photos.length}. Double-tap to like.`}>
              <Image source={src} style={{ width: mediaW, height: '100%' }} contentFit="cover" transition={200} />
            </Pressable>
          ))}
        </ScrollView>
        <LinearGradient pointerEvents="none" colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.55)']} locations={[0.55, 1]} style={StyleSheet.absoluteFill} />
        <LinearGradient pointerEvents="none" colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.35)']} start={{ x: 0.7, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, s.center, { opacity: burst, transform: [{ scale: burst.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) }] }]}>
          <Icon name="heart" size={96} color="#fff" filled />
        </Animated.View>
        <View pointerEvents="none" style={s.price}>
          <T size={14} color="#fff">
            <T bold size={16} color="#fff">
              CAD ${total}
            </T>
            {` / person · ${p.groupSize} people`}
          </T>
        </View>
        {p.photos.length > 1 && (
          <Row gap={6} style={s.dots}>
            {p.photos.map((_, i) => (
              <View key={i} style={[s.dot, i === slide && { backgroundColor: '#fff', width: 18 }]} />
            ))}
          </Row>
        )}
        <View style={s.rail}>
          {rail.map((r) => (
            <Pressable
              key={r.icon}
              onPress={() => {
                tap();
                r.onPress();
              }}
              hitSlop={4}
              accessibilityLabel={r.a11y}
              accessibilityState={{ selected: r.on }}
              style={{ alignItems: 'center', gap: 2 }}
            >
              <Icon name={r.icon} size={r.icon === 'share' ? 24 : 27} color={r.on ? (r.icon === 'heart' ? '#ff5a5f' : '#ffd166') : '#fff'} filled={r.on} />
              <T bold size={12} color="#fff">
                {r.label}
              </T>
            </Pressable>
          ))}
        </View>
      </View>

      <Stack gap={12} style={{ padding: 14 }}>
        <T size={15}>
          <T bold size={15}>
            {author.name.split(' ')[0]}{' '}
          </T>
          {p.caption}
        </T>
        <Row gap={10} wrap>
          {p.tags.map((t) => (
            <Pressable key={t} onPress={() => props.onTag(t)} hitSlop={4}>
              <T bold size={14} color={C.infoText}>
                {hashtag(t)}
              </T>
            </Pressable>
          ))}
        </Row>

        <Segmented
          options={[
            { id: 'itinerary', label: `Plan · ${p.itinerary.length}` },
            { id: 'budget', label: `Budget · $${total}` },
            { id: 'comments', label: `Chat · ${comments.length}` },
          ]}
          value={(tab ?? '') as Tab}
          onChange={(id) => setTab(tab === id ? null : id)}
        />

        {tab === 'itinerary' && (
          <View style={s.panel}>
            {p.itinerary.map((st) => (
              <Row key={st.time + st.title} gap={12} align="flex-start">
                <T bold muted size={13} style={{ width: 70 }}>
                  {st.time}
                </T>
                <Stack gap={1} style={{ flex: 1 }}>
                  <T bold size={15}>
                    {st.title}
                  </T>
                  {st.note && (
                    <T muted size={13}>
                      {st.note}
                    </T>
                  )}
                </Stack>
              </Row>
            ))}
            {p.tip && (
              <Row gap={8} align="flex-start" style={s.tip}>
                <Icon name="bulb" size={16} color={C.warnText} />
                <T size={14} color={C.warnText} style={{ flex: 1 }}>
                  {p.tip}
                </T>
              </Row>
            )}
          </View>
        )}

        {tab === 'budget' && (
          <View style={s.panel}>
            {p.costs.map((c) => (
              <Stack key={c.label} gap={4}>
                <Row between>
                  <T size={15}>{c.label}</T>
                  <T bold size={15}>
                    ${c.amount}
                  </T>
                </Row>
                <View style={s.bar}>
                  <View style={[s.barFill, { width: `${(c.amount / total) * 100}%` }]} />
                </View>
              </Stack>
            ))}
            <Row between style={{ paddingTop: 8, borderTopWidth: 1, borderTopColor: C.line }}>
              <T bold>Total per person</T>
              <T bold>CAD ${total}</T>
            </Row>
            <Tag tone={within ? 'success' : 'warn'}>{within ? `Within your $${ME.budgetMax} budget` : `$${total - ME.budgetMax} over your $${ME.budgetMax} budget`}</Tag>
          </View>
        )}

        {tab === 'comments' && (
          <View style={s.panel}>
            {comments.length ? (
              comments.map((c) => {
                const who = person(c.author);
                return (
                  <Row key={c.id} gap={10} align="flex-start">
                    <Avatar initials={who.initial} size={30} />
                    <T size={15} style={{ flex: 1 }}>
                      <T bold size={15}>
                        {who.name}{' '}
                      </T>
                      {c.text}
                      <T muted size={13}>{`  · ${c.ago}`}</T>
                    </T>
                  </Row>
                );
              })
            ) : (
              <T muted>No comments yet. Ask {author.name.split(' ')[0]} something!</T>
            )}
            <Row gap={8}>
              <Avatar initials={ME.initial} size={30} />
              <TextInput style={s.comment} placeholder="Add a comment…" placeholderTextColor={C.faint} value={draft} onChangeText={setDraft} onSubmitEditing={submit} returnKeyType="send" />
              <Pressable onPress={submit} disabled={!draft.trim()} style={[s.send, !draft.trim() && { opacity: 0.35 }]} accessibilityLabel="Post comment">
                <Icon name="send" size={18} color="#fff" />
              </Pressable>
            </Row>
          </View>
        )}

        <Row gap={10}>
          <Button icon="search" onPress={() => go(findTripsUrl(p))} style={{ flex: 1 }}>
            {`Trips to ${p.search ?? p.place}`}
          </Button>
          {p.author !== ME.id && (
            <Button variant="neutral" onPress={() => go('/messages')}>
              {`Message ${author.name.split(' ')[0]}`}
            </Button>
          )}
        </Row>
      </Stack>
    </View>
  );
}

/* ---------------- Share-your-trip composer ---------------- */
function Composer({ open, onClose, onPost }: { open: boolean; onClose: () => void; onPost: (p: Post) => void }) {
  const [photo, setPhoto] = useState(0);
  const [placeName, setPlaceName] = useState('');
  const [region, setRegion] = useState('');
  const [kind, setKind] = useState<PostKind>('Day trip');
  const [caption, setCaption] = useState('');
  const [stops, setStops] = useState('');
  const [cost, setCost] = useState('');
  const ok = !!placeName.trim() && !!caption.trim() && Number(cost) > 0;

  const submit = () => {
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
      photos: [PHOTO_LIBRARY[photo].src],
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
    <PageSheet open={open} onClose={onClose} title="Share your trip">
      <Stack gap={8}>
        <T bold size={15}>
          Cover photo
        </T>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ gap: 10, paddingHorizontal: 20 }}>
          {PHOTO_LIBRARY.map((p, i) => (
            <Pressable
              key={p.label}
              onPress={() => {
                tap();
                setPhoto(i);
              }}
              accessibilityLabel={p.label}
              accessibilityState={{ selected: photo === i }}
              style={[s.pick, photo === i && { borderColor: C.accent }]}
            >
              <Image source={p.src} style={{ width: '100%', height: '100%', borderRadius: 10 }} contentFit="cover" />
            </Pressable>
          ))}
        </ScrollView>
      </Stack>
      <Field label="Place" placeholder="e.g. Mont-Tremblant" value={placeName} onChangeText={setPlaceName} />
      <Field label="Region" placeholder="e.g. Laurentides, QC" value={region} onChangeText={setRegion} />
      <Stack gap={6}>
        <T bold size={15}>
          Trip length
        </T>
        <Segmented
          options={[
            { id: 'Day trip', label: 'Day trip' },
            { id: 'Weekend', label: 'Weekend' },
          ]}
          value={kind}
          onChange={(k) => setKind(k as PostKind)}
        />
      </Stack>
      <Field label="Total spent per person" prefix="$" keyboardType="decimal-pad" placeholder="65" value={cost} onChangeText={(v) => setCost(v.replace(/[^\d.]/g, ''))} />
      <Field label="Caption" placeholder="What made it worth it?" value={caption} onChangeText={setCaption} multiline />
      <Field label="Itinerary (one stop per line, optional)" placeholder={'9:00 Train from Montreal\n11:00 Summit hike\n16:00 Head home'} value={stops} onChangeText={setStops} multiline />
      <Button block disabled={!ok} onPress={submit}>
        Post story
      </Button>
      <T muted size={13}>
        Stories are visible to McGill students on TravelBuddy.
      </T>
    </PageSheet>
  );
}

/* ---------------- Tag explorer: tap a #tag or a place → similar trips, filterable ---------------- */
type Len = 'Any' | 'Day trip' | 'Weekend';
type Dist = 0 | 100 | 200;
type Sort = 'Best match' | 'Most liked' | 'Cheapest' | 'Closest';
const COSTS = [200, 120, 80, 50] as const;

function TagExplorer({ seed, posts, onClose, onSeed, onOpenPost }: { seed: Seed | null; posts: Post[]; onClose: () => void; onSeed: (s: Seed) => void; onOpenPost: (id: string) => void }) {
  const trips = useTrips();
  const [maxCost, setMaxCost] = useState<number>(200);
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

  const placeWords =
    seed?.type === 'place'
      ? seed.value
          .toLowerCase()
          .split(/[\s-]+/)
          .filter((w) => w.length > 3)
      : [];
  const openTrips = trips.filter(
    (v) =>
      (v.trip.experiences.some((e) => seedTags.includes(e)) || placeWords.some((w) => v.trip.destination.toLowerCase().includes(w) || v.trip.title.toLowerCase().includes(w))) &&
      pass(v.perPerson, v.trip.duration, v.trip.km),
  );

  const related = [...new Set(scored.flatMap((x) => x.p.tags))].filter((t) => !(seed?.type === 'tag' && t === seed.value)).slice(0, 8);
  const title = seed ? (seed.type === 'tag' ? hashtag(seed.value) : seed.value) : '';
  const goFrom = (to: string) => {
    onClose();
    setTimeout(() => go(to), 350);
  };

  const label = (t: string) => (
    <T bold muted size={13} style={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>
      {t}
    </T>
  );

  return (
    <PageSheet open={!!seed} onClose={onClose} eyebrow={seed?.type === 'place' ? 'Trips like this place' : 'Trips with this tag'} title={title}>
      <T muted style={{ marginTop: -8 }}>
        {results.length} {results.length === 1 ? 'story' : 'stories'} · {openTrips.length} open {openTrips.length === 1 ? 'trip' : 'trips'} you can join
      </T>

      <Stack gap={8}>
        {label('Max per person')}
        <ChipScroller>
          {COSTS.map((c) => (
            <Chip key={c} dark label={c === 200 ? 'Any price' : `Under $${c}`} selected={maxCost === c} onPress={() => setMaxCost(c)} />
          ))}
        </ChipScroller>
      </Stack>
      <Stack gap={8}>
        {label('Length · distance')}
        <ChipScroller>
          {(['Any', 'Day trip', 'Weekend'] as Len[]).map((l) => (
            <Chip key={l} dark label={l === 'Any' ? 'Any length' : l} selected={len === l} onPress={() => setLen(l)} />
          ))}
          <View style={{ width: 1, backgroundColor: C.line, marginHorizontal: 4 }} />
          {([0, 100, 200] as Dist[]).map((d) => (
            <Chip key={d} dark label={d ? `< ${d} km` : 'Any distance'} selected={dist === d} onPress={() => setDist(d)} />
          ))}
        </ChipScroller>
      </Stack>
      <Stack gap={8}>
        {label('Sort')}
        <ChipScroller>
          {(['Best match', 'Most liked', 'Cheapest', 'Closest'] as Sort[]).map((x) => (
            <Chip key={x} label={x} selected={sort === x} onPress={() => setSort(x)} />
          ))}
        </ChipScroller>
      </Stack>

      {related.length > 0 && (
        <Row gap={10} wrap>
          <T muted size={14}>
            Related:
          </T>
          {related.map((t) => (
            <Pressable key={t} onPress={() => onSeed({ type: 'tag', value: t })} hitSlop={4}>
              <T bold size={14} color={C.infoText}>
                {hashtag(t)}
              </T>
            </Pressable>
          ))}
        </Row>
      )}

      {openTrips.length > 0 && (
        <Stack gap={8}>
          {label('Open trips you can join')}
          {openTrips.map((v) => (
            <Pressable key={v.trip.id} onPress={() => goFrom(`/trip/${v.trip.id}`)} style={({ pressed }) => [s.exTrip, pressed && { opacity: 0.8 }]}>
              {v.trip.image && <Image source={v.trip.image} style={{ width: 56, height: 56, borderRadius: 10 }} contentFit="cover" />}
              <Stack gap={1} style={{ flex: 1 }}>
                <T bold>{v.trip.title}</T>
                <T muted size={13}>
                  {v.trip.shortDate} · {v.trip.km} km · {v.spotsLeft} {v.spotsLeft === 1 ? 'place' : 'places'} left
                </T>
              </Stack>
              <T bold color={C.accent}>
                ${Math.round(v.perPerson)}
              </T>
            </Pressable>
          ))}
        </Stack>
      )}

      <Stack gap={10}>
        {label('Stories with a similar plan')}
        {results.length ? (
          results.map(({ p, shared, samePlace }) => {
            const a = person(p.author);
            return (
              <View key={p.id} style={s.exItem}>
                <Row gap={12} align="flex-start">
                  <Image source={p.photos[0]} style={{ width: 76, height: 92, borderRadius: 12 }} contentFit="cover" />
                  <Stack gap={4} style={{ flex: 1 }}>
                    <Row between align="flex-start" gap={8}>
                      <T bold style={{ flex: 1 }}>
                        {p.place}
                      </T>
                      <T bold color={C.accent}>
                        ${perPersonCost(p)}
                      </T>
                    </Row>
                    <T muted size={13}>
                      by {a.name} · {p.kind} · {p.km ? `${p.km} km` : 'Distance n/a'} · ♥ {compact(p.likes)}
                    </T>
                    <T size={13} numberOfLines={2}>
                      {p.itinerary
                        .slice(0, 4)
                        .map((st) => st.title)
                        .join(' → ')}
                      {p.itinerary.length > 4 ? ` +${p.itinerary.length - 4}` : ''}
                    </T>
                    <Row gap={6} wrap>
                      {samePlace && <Tag tone="success">Same place</Tag>}
                      {shared.map((t) => (
                        <Tag key={t}>{hashtag(t)}</Tag>
                      ))}
                    </Row>
                  </Stack>
                </Row>
                <Row gap={8}>
                  <Button variant="neutral" small onPress={() => onOpenPost(p.id)} style={{ flex: 1 }}>
                    View story
                  </Button>
                  <Button small onPress={() => goFrom(findTripsUrl(p))} style={{ flex: 1 }}>
                    Find trips
                  </Button>
                </Row>
              </View>
            );
          })
        ) : (
          <T muted>Nothing matches these filters. Try a higher budget or any length.</T>
        )}
      </Stack>
    </PageSheet>
  );
}

const s = StyleSheet.create({
  shareBtn: { width: 46, height: 46, borderRadius: 23, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center', ...shadow.card },
  trend: { width: 132, height: 168, borderRadius: R.lg, overflow: 'hidden', backgroundColor: C.ink },
  rank: { position: 'absolute', top: 8, left: 8, width: 24, height: 24, borderRadius: 12, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center' },
  post: { backgroundColor: C.surface, borderRadius: 26, borderWidth: 1, borderColor: C.lineSoft, overflow: 'hidden', ...shadow.card },
  center: { alignItems: 'center', justifyContent: 'center' },
  price: { position: 'absolute', left: 12, bottom: 14, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 100, backgroundColor: 'rgba(0,0,0,0.45)' },
  dots: { position: 'absolute', top: 12, alignSelf: 'center' },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.55)' },
  rail: { position: 'absolute', right: 10, bottom: 14, gap: 16, alignItems: 'center' },
  panel: { backgroundColor: C.subtle, borderRadius: R.lg, padding: 14, gap: 12 },
  tip: { backgroundColor: C.warnSurface, borderRadius: R.md, padding: 10 },
  bar: { height: 6, borderRadius: 3, backgroundColor: C.line, overflow: 'hidden' },
  barFill: { height: 6, borderRadius: 3, backgroundColor: C.accent },
  comment: {
    flex: 1,
    backgroundColor: C.surface,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: C.line,
    paddingHorizontal: 14,
    paddingVertical: 9,
    fontFamily: F.regular,
    fontSize: 15,
    color: C.ink,
  },
  send: { width: 38, height: 38, borderRadius: 19, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  footerCta: { marginTop: 8, borderRadius: R.xl, padding: 20, gap: 10, backgroundColor: C.accent },
  pick: { width: 84, height: 84, borderRadius: 14, borderWidth: 3, borderColor: 'transparent', padding: 2 },
  exTrip: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, borderRadius: R.lg, backgroundColor: C.surface, borderWidth: 1, borderColor: C.lineSoft },
  exItem: { padding: 12, gap: 12, borderRadius: R.lg, backgroundColor: C.surface, borderWidth: 1, borderColor: C.lineSoft },
});
