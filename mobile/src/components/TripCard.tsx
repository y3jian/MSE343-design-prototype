import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { ME, tripPhoto, type Photo } from '../data/trips';
import { money, type Participation, type TripView } from '../state/store';
import { C, R, shadow, toneColors } from '../theme';
import { Icon } from './Icon';
import { Button, go, Row, Stack, T, Tag, tap } from './ui';

/** Participation status label — always words + colour (dual encoding, M3 §2.6). */
export function StatusTag({ status, full, onPhoto }: { status?: Participation; full?: boolean; onPhoto?: boolean }) {
  const style = onPhoto ? shadow.card : undefined;
  if (status === 'confirmed')
    return (
      <Tag tone="success" icon="check" style={style}>
        You’re going
      </Tag>
    );
  if (status === 'waitlisted')
    return (
      <Tag tone="warn" icon="clock" style={style}>
        Waitlisted
      </Tag>
    );
  if (status === 'interested')
    return (
      <Tag tone="info" icon="star" style={style}>
        Saved · no place held
      </Tag>
    );
  if (status === 'declined')
    return (
      <Tag tone="neutral" style={style}>
        You left this trip
      </Tag>
    );
  if (full)
    return (
      <Tag tone="warn" style={style}>
        Full · waitlist open
      </Tag>
    );
  return null;
}

/** Destination photo, or a tinted placeholder with the place name until a photo is added. */
export function TripMedia({ image, tone, label, style, children, scrim }: { image?: Photo; tone: string; label?: string; style?: StyleProp<ViewStyle>; children?: ReactNode; scrim?: boolean }) {
  return (
    <View style={[{ overflow: 'hidden' }, style]}>
      <LinearGradient colors={toneColors(tone)} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      {image ? (
        <Image source={image} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} />
      ) : label ? (
        <T bold size={18} color="rgba(255,255,255,0.85)" style={{ position: 'absolute', left: 16, bottom: 14 }}>
          {label}
        </T>
      ) : null}
      {scrim && <LinearGradient colors={['rgba(20,14,8,0.4)', 'rgba(20,14,8,0)', 'rgba(20,14,8,0.05)', 'rgba(20,14,8,0.82)']} locations={[0, 0.3, 0.45, 1]} style={StyleSheet.absoluteFill} />}
      {children}
    </View>
  );
}

/** One card design for every trip list: Home, Search results and Discover. */
export function TripCard({ view, budget = ME.budgetMax, showDistance, sameDate }: { view: TripView; budget?: number; showDistance?: boolean; sameDate?: boolean }) {
  const { trip, status, perPerson, spotsLeft, full } = view;
  const withinBudget = perPerson <= budget;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${trip.title}, ${trip.shortDate}, CAD ${money(perPerson)}`}
      onPress={() => {
        tap();
        go(`/trip/${trip.id}`);
      }}
      style={({ pressed }) => [s.card, pressed && { transform: [{ scale: 0.985 }], opacity: 0.95 }]}
    >
      <TripMedia image={trip.image} tone={trip.tone} label={trip.destination.split(',')[0]} style={{ height: 180 }}>
        <View style={{ position: 'absolute', top: 12, left: 12 }}>
          <StatusTag status={status} full={full} onPhoto />
        </View>
      </TripMedia>
      <View style={{ padding: 18, gap: 10 }}>
        <T bold muted size={14}>
          {trip.shortDate} · {trip.duration}
          {showDistance ? ` · ${trip.km} km from McGill` : ''}
        </T>
        <Stack gap={2}>
          <T bold size={22} lh={1.25}>
            {trip.title}
          </T>
          <T muted size={15}>
            {trip.destination}
          </T>
        </Stack>
        <Row gap={6} wrap>
          <Tag tone={withinBudget ? 'success' : 'warn'} icon={withinBudget ? 'check' : undefined}>
            {withinBudget ? `Within $${budget} budget` : `${money(perPerson - budget)} over budget`}
          </Tag>
          {sameDate && (
            <Tag tone="success" icon="check">
              Your date
            </Tag>
          )}
          {trip.experiences.map((x) => (
            <Tag key={x}>{x}</Tag>
          ))}
        </Row>
        <View style={s.foot}>
          <Stack gap={0} style={{ flex: 1 }}>
            <T bold size={22}>
              CAD {money(perPerson)}
              <T muted size={14}>
                {status === 'confirmed' ? '  your share' : '  if you join'}
              </T>
            </T>
            <T muted size={13}>
              {full ? `Full · ${view.confirmed} of ${trip.max} going` : `${view.confirmed} of ${trip.max} going · ${spotsLeft} ${spotsLeft === 1 ? 'place' : 'places'} left`}
            </T>
          </Stack>
          <View style={s.go}>
            <Icon name="arrowRight" size={18} color="#fff" />
          </View>
        </View>
      </View>
    </Pressable>
  );
}

/** Photo-backed prompt to organize a trip (Ottawa is the trip Sophia drafts in the wizard). */
export function CreateTripCta({ title, body }: { title: string; body: string }) {
  return (
    <View style={s.cta}>
      <TripMedia image={tripPhoto('ottawa')} tone="linear-gradient(135deg, #4a2f3a, #a05a6a)" style={StyleSheet.absoluteFill} />
      <LinearGradient colors={['rgba(20,14,8,0.82)', 'rgba(20,14,8,0.35)']} start={{ x: 0, y: 1 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
      <Stack gap={6}>
        <T bold size={24} color="#fff" lh={1.2}>
          {title}
        </T>
        <T size={16} color="rgba(255,255,255,0.92)">
          {body}
        </T>
      </Stack>
      <Button variant="light" icon="plus" to="/create/destination" style={{ alignSelf: 'flex-start' }}>
        Create a trip
      </Button>
    </View>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: C.surface, borderRadius: R.xl, borderWidth: 1, borderColor: C.lineSoft, overflow: 'hidden', ...shadow.card },
  foot: { flexDirection: 'row', alignItems: 'flex-end', gap: 12, paddingTop: 12, marginTop: 2, borderTopWidth: 1, borderTopColor: C.lineSoft },
  go: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  cta: { borderRadius: R.xl, overflow: 'hidden', padding: 22, gap: 16, minHeight: 210, justifyContent: 'flex-end' },
});
