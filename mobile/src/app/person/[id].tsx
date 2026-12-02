import { Redirect, useLocalSearchParams } from 'expo-router';
import { Pressable, View } from 'react-native';
import { Icon } from '../../components/Icon';
import { Avatar, Card, go, Header, Row, Screen, Stack, T, Tag, tap } from '../../components/ui';
import { PEOPLE, TRIPS } from '../../data/trips';
import { C, R } from '../../theme';

/* ---------------- Companion profile ---------------- */
export default function PersonProfile() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = id ? PEOPLE[id] : undefined;
  if (!p) return <Redirect href="/home" />;
  const first = p.name.split(' ')[0];
  const theirTrips = TRIPS.filter((t) => t.memberIds.includes(p.id));

  return (
    <Screen header={<Header title={`Meet ${first}`} />}>
      <Stack gap={12} style={{ alignItems: 'center', paddingTop: 8 }}>
        <View>
          <Avatar initials={p.initial} size={96} />
          <View
            style={{
              position: 'absolute',
              right: 0,
              bottom: 2,
              width: 28,
              height: 28,
              borderRadius: 14,
              backgroundColor: C.successText,
              borderWidth: 3,
              borderColor: C.page,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="check" size={13} color="#fff" strokeWidth={3.5} />
          </View>
        </View>
        <T bold size={28} center>
          {p.name}
        </T>
        <Row gap={6}>
          <Icon name="verified" size={16} color={C.successText} />
          <T bold size={15} color={C.successText}>
            University email verified
          </T>
        </Row>
        <Row gap={6} wrap style={{ justifyContent: 'center' }}>
          <Tag>{p.university}</Tag>
          <Tag>{p.term}</Tag>
          <Tag tone={p.exchange ? 'info' : 'neutral'}>{p.exchange ? 'Exchange student' : 'Not on exchange'}</Tag>
        </Row>
      </Stack>

      <Row gap={10}>
        {[
          [String(p.tripsJoined), 'trips joined'],
          [String(p.tripsOrganized), 'organized'],
          [p.memberSince, 'member since'],
        ].map(([n, l]) => (
          <View key={l} style={{ flex: 1, backgroundColor: C.surface, borderRadius: R.lg, borderWidth: 1, borderColor: C.lineSoft, padding: 12, alignItems: 'center' }}>
            <T bold size={22}>
              {n}
            </T>
            <T muted size={13}>
              {l}
            </T>
          </View>
        ))}
      </Row>

      <Card>
        <T bold size={20}>
          A little about {first}
        </T>
        <T size={17}>{p.bio}</T>
        <Row gap={6} wrap>
          {p.interests.map((t) => (
            <Tag key={t} tone="success">
              {t}
            </Tag>
          ))}
        </Row>
        {[
          ['Studies', p.program],
          ['From', p.from],
          ['Speaks', p.languages],
          ['Travel style', p.style],
          ['Track record', `${p.tripsJoined} trips with McGill students · no cancellations`],
        ].map(([k, v]) => (
          <Stack key={k} gap={1}>
            <T bold muted size={13}>
              {k}
            </T>
            <T size={16}>{v}</T>
          </Stack>
        ))}
      </Card>

      <Card gap={10}>
        <T bold size={18}>
          Upcoming trips with {first}
        </T>
        {theirTrips.map((t) => (
          <Pressable
            key={t.id}
            onPress={() => {
              tap();
              go(`/trip/${t.id}`);
            }}
            style={({ pressed }) => [{ flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 12, backgroundColor: pressed ? '#ece5d9' : C.subtle }]}
          >
            <Stack gap={1} style={{ flex: 1 }}>
              <T bold>{t.title}</T>
              <T muted size={14}>
                {t.shortDate} · {t.organizerId === p.id ? 'Organizer' : 'Participant'}
              </T>
            </Stack>
            <Icon name="chevronRight" size={18} color={C.faint} />
          </Pressable>
        ))}
        <T muted size={13}>
          Messaging opens in a trip chat once you both confirm the same trip.
        </T>
      </Card>
    </Screen>
  );
}
