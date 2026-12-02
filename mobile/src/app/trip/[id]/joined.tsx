import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { TripMedia } from '../../../components/TripCard';
import { Banner, Button, Card, go, Header, Row, Screen, Stack, T, TextLink } from '../../../components/ui';
import { PEOPLE, SHARE_RULE } from '../../../data/trips';
import { money, useTrip } from '../../../state/store';
import { C, R } from '../../../theme';

/* ---------------- Trip joined ---------------- */
export default function TripJoined() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const view = useTrip(id);
  if (!view) return <Redirect href="/home" />;
  if (view.status !== 'confirmed') return <Redirect href={`/trip/${view.trip.id}`} />;
  const { trip, confirmed, perPerson, groupTotal } = view;
  const organizer = PEOPLE[trip.organizerId];
  const others = trip.memberIds.map((m) => PEOPLE[m].name.split(' ')[0]);
  const done = () => router.dismissTo(`/trip/${trip.id}`);

  return (
    <Screen header={<Header title="You’re in" onBack={done} />}>
      <Stack gap={6}>
        <T bold size={30} lh={1.15}>
          You’re going to {trip.city}
        </T>
        <T muted size={17}>
          {organizer.name.split(' ')[0]} has been notified.
        </T>
      </Stack>
      <Banner icon="verified">{`Place confirmed · ${confirmed} of ${trip.max} participants`}</Banner>
      <TripMedia image={trip.image} tone={trip.tone} scrim style={s.hero}>
        <Stack gap={4} style={{ marginTop: 'auto', padding: 18 }}>
          <T bold size={24} color="#fff">
            {trip.title}
          </T>
          <T bold size={15} color="rgba(255,255,255,0.92)">
            {trip.shortDate} · Meet {trip.meet.place}, {trip.meet.time}
          </T>
        </Stack>
      </TripMedia>
      <Card>
        <Row gap={16} align="flex-start">
          <Stack gap={2} style={{ flex: 1 }}>
            <T bold muted size={13}>
              Your share
            </T>
            <T bold size={26}>
              CAD {money(perPerson)}
            </T>
            <T muted size={14}>
              {money(groupTotal)} total ÷ {confirmed} going
            </T>
          </Stack>
          <Stack gap={2} style={{ flex: 1 }}>
            <T bold muted size={13}>
              Group size
            </T>
            <T bold size={26}>
              {confirmed} of {trip.max}
            </T>
            <T muted size={14}>
              Minimum {trip.min} · {trip.max - confirmed} {trip.max - confirmed === 1 ? 'place' : 'places'} left
            </T>
          </Stack>
        </Row>
        <Button block to={`/chat/${trip.id}`}>
          Open trip chat
        </Button>
        <Button block variant="secondary" onPress={done}>
          View trip details
        </Button>
      </Card>
      <Card>
        <T bold size={21}>
          Before you head out
        </T>
        {[
          [`Meet at ${trip.meet.place}, ${trip.meet.time}.`, `The group leaves at ${trip.meet.leave}. It’s pinned at the top of your trip chat.`],
          ['Say hello in your trip chat.', `Meet ${others.slice(0, -1).join(', ')} and ${others[others.length - 1]}.`],
          ['Watch for plan updates.', SHARE_RULE],
        ].map(([title, body], i) => (
          <Row key={title} gap={12} align="flex-start">
            <View style={s.num}>
              <T bold size={13}>
                {i + 1}
              </T>
            </View>
            <Stack gap={2} style={{ flex: 1 }}>
              <T bold>{title}</T>
              <T muted size={15}>
                {body}
              </T>
            </Stack>
          </Row>
        ))}
        <TextLink onPress={() => go('/trips')} icon="arrowRight">
          See it in Trips
        </TextLink>
      </Card>
    </Screen>
  );
}

const s = StyleSheet.create({
  hero: { height: 200, borderRadius: R.xl },
  num: { width: 26, height: 26, borderRadius: 13, backgroundColor: C.subtle, alignItems: 'center', justifyContent: 'center' },
});
