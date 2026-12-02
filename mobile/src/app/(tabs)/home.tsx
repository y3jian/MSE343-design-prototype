import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar, go, Row, SectionTitle, Stack, T, Tag, TextLink, tap } from '../../components/ui';
import { DEFAULT_CRITERIA, SearchForm, searchHref } from '../../components/SearchForm';
import { CreateTripCta, StatusTag, TripCard, TripMedia } from '../../components/TripCard';
import { tripPhoto, type Photo } from '../../data/trips';
import { useDerived, useStore, useTrips } from '../../state/store';
import { C, R, shadow } from '../../theme';

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

function UpcomingRow({ image, tone, month, day, title, meta, tag, to }: { image?: Photo; tone: string; month: string; day: string; title: string; meta: string; tag: React.ReactNode; to: string }) {
  return (
    <Pressable
      onPress={() => {
        tap();
        go(to);
      }}
      style={({ pressed }) => [s.upcoming, pressed && { opacity: 0.8 }]}
      accessibilityRole="button"
    >
      <TripMedia image={image} tone={tone} style={s.thumb}>
        <View style={s.date}>
          <T bold size={11} color={C.muted} lh={1.1} style={{ textTransform: 'uppercase' }}>
            {month}
          </T>
          <T bold size={18} lh={1.1}>
            {day}
          </T>
        </View>
      </TripMedia>
      <Stack gap={4} style={{ flex: 1 }}>
        <T bold size={17} lh={1.25}>
          {title}
        </T>
        <T muted size={13} numberOfLines={2}>
          {meta}
        </T>
        {tag}
      </Stack>
    </Pressable>
  );
}

export default function Home() {
  const insets = useSafeAreaInsets();
  const trips = useTrips();
  const { state } = useStore();
  const { statusLabel, statusTone, cabinIncreaseResolved } = useDerived();
  const joined = trips.filter((t) => t.status === 'confirmed');
  const popular = [...trips].sort((a, b) => Number(b.trip.tags.includes('Popular')) - Number(a.trip.tags.includes('Popular'))).slice(0, 3);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.page }} contentContainerStyle={{ paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
      {/* Photo-led welcome: a real day trip from McGill */}
      <View style={[s.hero, { paddingTop: insets.top + 12 }]}>
        <Image source={tripPhoto('laurentians-day')} style={StyleSheet.absoluteFill} contentFit="cover" />
        <LinearGradient colors={['rgba(20,14,8,0.35)', 'rgba(20,14,8,0.05)', 'rgba(20,14,8,0.75)']} locations={[0, 0.35, 1]} style={StyleSheet.absoluteFill} />
        <Row between>
          <Pressable onPress={() => go('/trip/laurentians-day')} style={s.credit}>
            <T bold size={12} color="#fff">
              Saint-Sauveur · 75 km from campus
            </T>
          </Pressable>
          <Pressable onPress={() => go('/profile')} accessibilityLabel="Your profile" hitSlop={8}>
            <Avatar initials="S" size={40} />
          </Pressable>
        </Row>
        <Stack gap={6} style={{ marginTop: 'auto' }}>
          <T bold size={38} lh={1.05} color="#fff" style={{ letterSpacing: -0.8 }}>
            {greeting()},{'\n'}Sophia
          </T>
          <T size={16} color="rgba(255,255,255,0.92)">
            Find McGill students heading the same way this term, or start a trip of your own.
          </T>
        </Stack>
      </View>

      <View style={s.searchCard}>
        <SearchForm initial={DEFAULT_CRITERIA} collapsible onSubmit={(c) => go(searchHref(c))} />
      </View>

      <Stack gap={24} style={{ padding: 16, paddingTop: 28 }}>
        <Stack gap={12}>
          <SectionTitle
            action={
              <TextLink to="/trips" size={15} icon="arrowRight">
                All
              </TextLink>
            }
          >
            Your upcoming trips
          </SectionTitle>
          {joined.map((v) => (
            <UpcomingRow
              key={v.trip.id}
              image={v.trip.image}
              tone={v.trip.tone}
              month={v.trip.shortDate.split(' ')[0]}
              day={v.trip.shortDate.split(' ')[1]}
              title={v.trip.title}
              meta={`${v.confirmed} of ${v.trip.max} going · Meet ${v.trip.meet.place}, ${v.trip.meet.time}`}
              tag={<StatusTag status="confirmed" />}
              to={`/trip/${v.trip.id}`}
            />
          ))}
          <UpcomingRow
            image={tripPhoto('laurentians-cabin')}
            tone="linear-gradient(135deg, #2f4a3a, #6a8f5e)"
            month="Dec"
            day="5"
            title="Laurentians cabin weekend"
            meta={`You’re the organizer · ${state.organizerState !== 'pending' ? 'Finalized' : cabinIncreaseResolved ? 'Ready for you to finalize' : 'Cost change waiting on answers'}`}
            tag={<Tag tone={statusTone}>{statusLabel.split(' · ')[0]}</Tag>}
            to="/organizer"
          />
          {joined.length === 0 && (
            <T muted size={14}>
              Trips you join will also appear here.
            </T>
          )}
        </Stack>

        <Stack gap={12}>
          <SectionTitle
            action={
              <TextLink to="/discover" size={15} icon="arrowRight">
                Stories
              </TextLink>
            }
          >
            Popular with McGill students
          </SectionTitle>
          {popular.map((v) => (
            <TripCard key={v.trip.id} view={v} showDistance />
          ))}
        </Stack>

        <CreateTripCta title="Have somewhere in mind?" body="Organize your own trip. Enter the group total and TravelBuddy works out everyone’s share." />
      </Stack>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  hero: { height: 400, paddingHorizontal: 20, paddingBottom: 72, overflow: 'hidden', backgroundColor: '#3b3a2a' },
  credit: { backgroundColor: 'rgba(20,14,8,0.45)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 100 },
  searchCard: { marginTop: -52, marginHorizontal: 12, backgroundColor: C.surface, borderRadius: R.xl, padding: 18, borderWidth: 1, borderColor: C.line, ...shadow.float },
  upcoming: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12, backgroundColor: C.surface, borderRadius: R.lg, borderWidth: 1, borderColor: C.lineSoft },
  thumb: { width: 84, height: 84, borderRadius: 12 },
  date: { position: 'absolute', left: 6, top: 6, backgroundColor: 'rgba(255,255,255,0.94)', borderRadius: 8, paddingHorizontal: 7, paddingVertical: 3, alignItems: 'center' },
});
