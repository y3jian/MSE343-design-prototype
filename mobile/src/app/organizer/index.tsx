import * as Clipboard from 'expo-clipboard';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { useFinalizeBlocker } from '../../components/OrganizerDecision';
import { useToast } from '../../components/Overlays';
import { TripMedia } from '../../components/TripCard';
import { Banner, Button, Card, Field, Header, Row, Screen, Stack, T, Tag } from '../../components/ui';
import { PEOPLE, tripPhoto } from '../../data/trips';
import { CABIN_TOTAL, money, useDerived, useStore } from '../../state/store';
import { C, R } from '../../theme';

type RosterStatus = 'Going' | 'Interested' | 'Left' | 'Waitlisted';
const TONE_COLOR = { success: C.successText, warn: C.warnText, neutral: C.muted } as const;

/** Simulates a participant answering a reminder, so the approval loop can be demoed end to end. */
function useAcceptAfterReminder() {
  const { set, notify } = useStore();
  const toast = useToast();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (id: string) => {
    set((s) => ({ reminded: [...s.reminded, id] }));
    toast(`Reminder sent to ${PEOPLE[id].name}`);
    timer.current = setTimeout(() => {
      set((s) => ({ accepted: { ...s.accepted, [id]: true } }));
      notify('share-accepted', 'laurentians-cabin');
      toast(`${PEOPLE[id].name.split(' ')[0]} accepted the new share`);
    }, 2500);
  };
}

/* ---------------- 11 Organizer · Manage trip ---------------- */
export default function ManageTrip() {
  const { saved } = useLocalSearchParams<{ saved?: string }>();
  const { state, set, notify } = useStore();
  const { statusLabel, statusTone, cabinConfirmed, cabinPerPerson, cabinAcceptances, cabinIncreaseResolved } = useDerived();
  const toast = useToast();
  const remind = useAcceptAfterReminder();
  const blocker = useFinalizeBlocker();
  const [email, setEmail] = useState('');

  const placesLeft = 5 - cabinConfirmed;
  const closed = state.organizerState === 'closed';
  const canOfferJules = !state.julesOffered && placesLeft > 0 && !closed;

  const offerJules = () => {
    set({ julesOffered: true });
    notify('spot-accepted', 'laurentians-cabin');
    toast(`Jules accepted · Shares are back to ${money(CABIN_TOTAL / (cabinConfirmed + 1))} each`);
  };

  const roster: { id: string; name: string; meta: string; status: RosterStatus }[] = [
    { id: 'sophia', name: 'Sophia Laurent', meta: 'You · Organizer', status: 'Going' },
    ...cabinAcceptances.map(({ id, accepted }) => ({
      id,
      name: PEOPLE[id].name,
      meta: state.julesOffered
        ? 'Share back to $90 · no answer needed'
        : accepted
          ? 'Accepted the $112.50 share'
          : state.reminded.includes(id)
            ? 'Reminder sent · hasn’t answered yet'
            : 'Hasn’t answered the new $112.50 share',
      status: 'Going' as RosterStatus,
    })),
    {
      id: 'jules',
      name: 'Jules Tremblay',
      meta: state.julesOffered ? 'Accepted Lucas’s place from the waitlist' : 'Waitlist #1 · Place not held',
      status: state.julesOffered ? 'Going' : 'Waitlisted',
    },
    { id: 'emma', name: 'Emma Chen', meta: state.reminded.includes('emma') ? 'Reminder sent · Waiting for reply' : 'Interested · Hasn’t joined', status: 'Interested' },
    { id: 'lucas', name: 'Lucas Martin', meta: 'Left the trip', status: 'Left' },
  ];
  const order: RosterStatus[] = ['Going', 'Waitlisted', 'Interested', 'Left'];
  const ordered = [...roster].sort((a, b) => order.indexOf(a.status) - order.indexOf(b.status));

  const invite = () => {
    if (!/^[^@\s]+@(mail\.)?mcgill\.ca$/i.test(email.trim())) {
      toast('Use a McGill email address (…@mail.mcgill.ca)');
      return;
    }
    toast(`Invite sent to ${email.trim()}`);
    setEmail('');
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <Screen header={<Header title="Manage trip" subtitle="You’re the organizer" />}>
        <TripMedia image={tripPhoto('laurentians-cabin')} tone="linear-gradient(135deg, #2f4a3a, #6a8f5e)" scrim style={{ height: 180, borderRadius: R.xl }}>
          <Stack gap={2} style={{ marginTop: 'auto', padding: 16 }}>
            <T bold size={26} color="#fff" lh={1.15}>
              Laurentians cabin weekend
            </T>
            <T bold size={14} color="rgba(255,255,255,0.92)">
              December 5–6, 2026 · Meet Roddick Gates, Fri 4:00 p.m.
            </T>
          </Stack>
        </TripMedia>

        {saved === '1' && <Banner icon="check">Changes saved · Everyone going has been notified.</Banner>}

        <Card gap={12}>
          <T bold size={17} color={TONE_COLOR[statusTone]}>
            {statusLabel}
          </T>
          {state.organizerState === 'pending' && blocker && (
            <T muted size={14}>
              {blocker}
            </T>
          )}
          {state.organizerState === 'pending' && (
            <Button disabled={!!blocker} to="/organizer/confirm">
              Finalize trip
            </Button>
          )}
          <Row gap={10}>
            {state.organizerState === 'confirmed' && (
              <Button variant="secondary" to="/organizer/close" style={{ flex: 1 }}>
                Close to joins
              </Button>
            )}
            <Button variant="secondary" to="/organizer/edit" style={{ flex: 1 }}>
              Edit trip
            </Button>
          </Row>
        </Card>

        {/* Shared cost and the consent rule (F2/F3) */}
        <Card gap={12}>
          <T bold muted size={13} style={{ letterSpacing: 0.6 }}>
            SHARE PER PERSON
          </T>
          <T bold size={30}>
            CAD {money(cabinPerPerson)}
          </T>
          <T muted size={15}>
            ${CABIN_TOTAL} cabin & car total ÷ {cabinConfirmed} people going
          </T>
          {state.julesOffered ? (
            <Banner icon="check">Jules took Lucas’s place · Everyone is back to $90.</Banner>
          ) : (
            <>
              <Banner tone="warn">Lucas left · Shares would rise from $90 to $112.50</Banner>
              <T size={15}>
                The increase only applies once everyone going accepts it.{' '}
                <T bold size={15}>
                  {cabinAcceptances.filter((a) => a.accepted).length} of {cabinAcceptances.length} accepted
                </T>
                {cabinIncreaseResolved ? '.' : '. Or keep everyone at $90 by filling the place:'}
              </T>
              {canOfferJules && <Button onPress={offerJules}>Offer the place to Jules (waitlist #1)</Button>}
            </>
          )}
          <Button variant="secondary" to="/chat/laurentians-cabin">
            Message the group
          </Button>
        </Card>

        <Card gap={12}>
          <Row between>
            <T bold size={20}>
              {cabinConfirmed} of 5 going
            </T>
            <T bold muted>
              {placesLeft ? `${placesLeft} place open` : 'Full'}
            </T>
          </Row>
          <Row gap={6}>
            {[1, 2, 3, 4, 5].map((n) => (
              <View key={n} style={[s.cap, n <= cabinConfirmed && { backgroundColor: C.successText }]} />
            ))}
          </Row>
          {cabinConfirmed >= 3 && (
            <Tag tone="success" icon="check">
              Minimum of 3 reached
            </Tag>
          )}
          <T bold size={20} style={{ marginTop: 6 }}>
            Participants
          </T>
          {ordered.map((p) => {
            const acceptance = cabinAcceptances.find((a) => a.id === p.id);
            const needsAnswer = acceptance && !acceptance.accepted && !state.julesOffered;
            const tone = p.status === 'Going' ? 'success' : p.status === 'Waitlisted' ? 'warn' : 'neutral';
            return (
              <View key={p.id} style={s.row}>
                <Row between align="flex-start" gap={10}>
                  <Stack gap={2} style={{ flex: 1 }}>
                    <T bold size={16}>
                      {p.name}
                    </T>
                    <T bold={!!needsAnswer} muted={!needsAnswer} size={13} color={needsAnswer ? C.warnText : undefined}>
                      {p.meta}
                    </T>
                  </Stack>
                  <Tag tone={tone}>{p.status}</Tag>
                </Row>
                {needsAnswer && !state.reminded.includes(p.id) && (
                  <Button small variant="secondary" onPress={() => remind(p.id)} style={{ alignSelf: 'flex-start' }}>
                    {`Remind ${p.name.split(' ')[0]}`}
                  </Button>
                )}
                {p.id === 'emma' && !state.reminded.includes('emma') && (
                  <Button
                    small
                    variant="secondary"
                    style={{ alignSelf: 'flex-start' }}
                    onPress={() => {
                      set((s2) => ({ reminded: [...s2.reminded, 'emma'] }));
                      toast('Reminder sent to Emma Chen');
                    }}
                  >
                    Remind Emma
                  </Button>
                )}
              </View>
            );
          })}
        </Card>

        <Card gap={12}>
          <T bold size={20}>
            Invite students
          </T>
          {closed ? (
            <T muted size={14}>
              This trip is closed to new joins, so invites are turned off.
            </T>
          ) : (
            <>
              <Field
                label="Student email"
                placeholder="name@mail.mcgill.ca"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
                onSubmitEditing={invite}
                returnKeyType="send"
              />
              <Row gap={10}>
                <Button onPress={invite} style={{ flex: 1 }}>
                  Send invite
                </Button>
                <Button
                  variant="neutral"
                  style={{ flex: 1 }}
                  onPress={() => {
                    Clipboard.setStringAsync('https://travelbuddy.app/t/laurentians-cabin').catch(() => {});
                    toast('Invite link copied');
                  }}
                >
                  Copy link
                </Button>
              </Row>
              <T muted size={13}>
                Only verified university students can open the link.
              </T>
            </>
          )}
        </Card>
      </Screen>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  cap: { flex: 1, height: 10, borderRadius: 5, backgroundColor: C.subtle },
  row: { gap: 8, paddingVertical: 10, borderTopWidth: 1, borderTopColor: C.lineSoft },
});
