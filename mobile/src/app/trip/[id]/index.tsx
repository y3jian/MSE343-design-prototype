import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '../../../components/Icon';
import { Sheet, useToast } from '../../../components/Overlays';
import { TripMedia } from '../../../components/TripCard';
import { Avatar, Banner, Bullets, Button, Checkbox, Divider, go, Row, Stack, T, Tag, tap } from '../../../components/ui';
import { ME, PEOPLE, SHARE_RULE, type Person } from '../../../data/trips';
import { lineShare, money, useStore, useTrip, useTripActions, type TripView } from '../../../state/store';
import { C, R, shadow } from '../../../theme';

const first = (p: Person) => p.name.split(' ')[0];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={s.card}>
      <T bold size={21}>
        {title}
      </T>
      {children}
    </View>
  );
}

function PersonRow({ person, role }: { person: Person; role?: string }) {
  return (
    <Pressable
      onPress={() => {
        tap();
        go(`/person/${person.id}`);
      }}
      style={({ pressed }) => [s.person, pressed && { backgroundColor: C.subtle }]}
      accessibilityRole="button"
    >
      <Avatar initials={person.initial} />
      <Stack gap={1} style={{ flex: 1 }}>
        <T bold size={16}>
          {person.name}
        </T>
        <T muted size={13} numberOfLines={1}>
          {role ? `${role} · ` : ''}
          {person.program}
          {person.exchange && !/exchange/i.test(person.program) ? ' · Exchange' : ''}
        </T>
      </Stack>
      <Icon name="verified" size={18} color={C.successText} />
      <Icon name="chevronRight" size={18} color={C.faint} />
    </Pressable>
  );
}

/* ---------------- Trip details — one template for every trip ---------------- */
export default function TripPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const view = useTrip(id);
  const { state, toggle } = useStore();
  const actions = useTripActions();
  const toast = useToast();
  const insets = useSafeAreaInsets();
  const [modal, setModal] = useState<'join' | 'leave' | 'waitlist' | null>(null);

  if (!view) return <Redirect href="/home" />;
  const { trip, status, confirmed, spotsLeft, full, perPerson, groupTotal, currentShare, shareAtMax, splitBy } = view;
  const organizer = PEOPLE[trip.organizerId];
  const members = trip.memberIds.filter((m) => m !== trip.organizerId).map((m) => PEOPLE[m]);
  const costsOpen = !!state.expanded[`costs/${trip.id}`];
  const underBudget = ME.budgetMax - perPerson;
  const isGoing = status === 'confirmed';
  const canSave = status === undefined || status === 'interested' || status === 'declined';
  const interested = trip.interestedCount + (status === 'interested' ? 1 : 0);

  const cta =
    status === 'confirmed'
      ? { label: 'Open trip chat', variant: 'primary' as const, onPress: () => go(`/chat/${trip.id}`) }
      : status === 'waitlisted'
        ? {
            label: 'Leave waitlist',
            variant: 'secondary' as const,
            onPress: () => {
              actions.leaveWaitlist(trip.id);
              toast('You left the waitlist. Still saved as interested.');
            },
          }
        : full
          ? { label: 'Join waitlist', variant: 'primary' as const, onPress: () => setModal('waitlist') }
          : { label: 'Join trip', variant: 'primary' as const, onPress: () => setModal('join') };

  const toggleSave = () => {
    tap();
    if (status === 'interested') {
      actions.unsave(trip.id);
      toast('Removed from Interested', { label: 'Undo', onClick: () => actions.restore(trip.id, 'interested') });
    } else {
      actions.save(trip.id);
      toast('Saved to Trips · Interested. No place is held.');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.page }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 + insets.bottom }}>
        {/* Full-bleed destination photograph carries the title (photo-led) */}
        <TripMedia image={trip.image} tone={trip.tone} scrim style={[s.hero, { paddingTop: insets.top + 8 }]}>
          <Row between style={{ paddingHorizontal: 12 }}>
            <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/home'))} style={s.roundBtn} accessibilityLabel="Back" hitSlop={6}>
              <Icon name="chevronLeft" size={24} />
            </Pressable>
            {canSave && (
              <Pressable onPress={toggleSave} style={s.save} accessibilityRole="button" accessibilityState={{ selected: status === 'interested' }}>
                <Icon name="star" size={16} filled={status === 'interested'} color={status === 'interested' ? C.accent : C.ink} />
                <T bold size={14} color={status === 'interested' ? C.accent : C.ink}>
                  {status === 'interested' ? 'Saved' : 'Save as interested'}
                </T>
              </Pressable>
            )}
          </Row>
          <Stack gap={10} style={{ marginTop: 'auto', padding: 20 }}>
            <Row gap={6} wrap>
              <Tag tone="light">{full ? `Full · ${trip.waitlistAhead + (status === 'waitlisted' ? 1 : 0)} on waitlist` : `${spotsLeft} ${spotsLeft === 1 ? 'place' : 'places'} open`}</Tag>
              <Tag tone="light" icon="users">
                {`${confirmed} of ${trip.max} going`}
              </Tag>
            </Row>
            <T bold size={34} lh={1.08} color="#fff" style={{ letterSpacing: -0.6 }}>
              {trip.title}
            </T>
            <T bold size={15} color="rgba(255,255,255,0.95)">
              {trip.destination} · {trip.dateLabel}
              {'\n'}Meet {trip.meet.place}, {trip.meet.time}
            </T>
          </Stack>
        </TripMedia>

        <Stack gap={16} style={{ padding: 16 }}>
          {status === 'confirmed' && <Banner icon="verified">{`You’re going · participant ${confirmed} of ${trip.max}. Meet at ${trip.meet.place}, ${trip.meet.time}.`}</Banner>}
          {status === 'interested' && (
            <Banner tone="info" icon="star">
              {full
                ? 'Saved as interested · this trip is full. Join the waitlist to be offered the next place that opens.'
                : 'Saved as interested · no place is held. Join the trip to confirm your place and unlock the chat.'}
            </Banner>
          )}
          {status === 'declined' && <Banner tone="info">You left this trip, so it’s listed under Trips · Declined. You can rejoin while places remain.</Banner>}
          {status === 'waitlisted' && (
            <Banner tone="warn" icon="clock">{`You’re #${view.waitlistPosition} on the waitlist. We’ll notify you if a place opens. You’re not in the cost split yet.`}</Banner>
          )}

          {/* Your share */}
          <View style={s.card}>
            <T bold muted size={13} style={{ textTransform: 'uppercase', letterSpacing: 0.6 }}>
              Your share
            </T>
            <Stack gap={2}>
              <T bold size={34} lh={1.1}>
                CAD {money(perPerson)}
              </T>
              <T muted size={14}>
                {money(groupTotal)} group total ÷ {splitBy} {isGoing ? 'people going' : full ? 'people, if a place opens for you' : `people (${confirmed} going + you)`}
              </T>
            </Stack>
            <Tag tone={underBudget >= 0 ? 'success' : 'warn'} icon={underBudget >= 0 ? 'check' : undefined}>
              {underBudget >= 0 ? `${money(underBudget)} under your $${ME.budgetMax} budget` : `${money(-underBudget)} over your $${ME.budgetMax} budget`}
            </Tag>
            {!isGoing && !full && currentShare > perPerson && (
              <View style={s.note}>
                <T bold size={14} color={C.successText}>
                  Joining lowers everyone’s share from {money(currentShare)} to {money(perPerson)}.{splitBy < trip.max ? ` If all ${trip.max} places fill, it drops to ${money(shareAtMax)}.` : ''}
                </T>
              </View>
            )}
            <Stack gap={10}>
              {trip.costs.map((c) => (
                <Row key={c.label} between gap={16}>
                  <T muted size={15} style={{ flex: 1 }}>
                    {c.label}
                  </T>
                  <T size={15}>
                    {money(lineShare(c.total, view))}
                    {c.total > 0 ? (
                      <T muted size={12}>
                        {` of ${money(c.total)}`}
                      </T>
                    ) : null}
                  </T>
                </Row>
              ))}
            </Stack>
            <Pressable
              onPress={() => {
                tap();
                toggle(`costs/${trip.id}`);
              }}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 40 }}
              accessibilityRole="button"
              accessibilityState={{ expanded: costsOpen }}
            >
              <T bold>What’s included</T>
              <View style={{ transform: [{ rotate: costsOpen ? '180deg' : '0deg' }] }}>
                <Icon name="chevronDown" size={18} />
              </View>
            </Pressable>
            {costsOpen && (
              <Stack gap={10}>
                <Stack gap={2}>
                  <T bold size={15}>
                    Included in this estimate
                  </T>
                  <T muted size={15}>
                    {trip.costs
                      .filter((c) => c.total > 0)
                      .map((c) => c.label.split(' · ')[0])
                      .join(', ')}
                    .
                  </T>
                </Stack>
                <Stack gap={2}>
                  <T bold size={15}>
                    Not included
                  </T>
                  <T muted size={15}>
                    {trip.excluded}. No payment is collected in TravelBuddy — the group settles costs directly.
                  </T>
                </Stack>
              </Stack>
            )}
            <T muted size={13}>
              {SHARE_RULE}
            </T>
            {isGoing ? (
              <Pressable onPress={() => setModal('leave')} hitSlop={8} style={{ alignSelf: 'center', paddingVertical: 4 }}>
                <T bold size={15} color={C.dangerText}>
                  Can’t make it? Leave this trip
                </T>
              </Pressable>
            ) : (
              <T muted size={13}>
                {status === 'waitlisted'
                  ? `You’re #${view.waitlistPosition} in line · No place held`
                  : full
                    ? `Full · ${trip.waitlistAhead} ${trip.waitlistAhead === 1 ? 'student' : 'students'} waiting · Respond by ${trip.joinBy}`
                    : `Join by ${trip.joinBy} · ${spotsLeft} ${spotsLeft === 1 ? 'place' : 'places'} left · No payment now`}
              </T>
            )}
          </View>

          <Section title="Who’s going">
            <PersonRow person={organizer} role="Organizer" />
            <Row gap={6} wrap>
              <Tag tone="success">{`${confirmed} of ${trip.max} going`}</Tag>
              <Tag>{`Minimum ${trip.min} to go ahead`}</Tag>
              {interested > 0 && <Tag>{`${interested} interested · no place held`}</Tag>}
            </Row>
            <Divider />
            {members.map((p) => (
              <PersonRow key={p.id} person={p} />
            ))}
            {isGoing && (
              <View style={[s.person, { backgroundColor: C.successSurface }]}>
                <Avatar initials="S" />
                <Stack gap={1} style={{ flex: 1 }}>
                  <T bold size={16}>
                    Sophia Laurent · You
                  </T>
                  <T muted size={13}>
                    BSc Computer Science · Year 2
                  </T>
                </Stack>
                <Tag tone="success" icon="check">
                  Going
                </Tag>
              </View>
            )}
          </Section>

          <Section title="The day at a glance">
            <View style={s.timeline}>
              <Stop
                time={trip.meet.time}
                accent
                title={`Meet at ${trip.meet.place}`}
                note={isGoing ? `Look for ${first(organizer)} — the group leaves at ${trip.meet.leave}.` : `Public meeting spot · the group leaves at ${trip.meet.leave}.`}
              />
              {trip.itinerary.map((st) => (
                <Stop key={st.time} time={st.time} title={st.what} />
              ))}
            </View>
            <T muted size={14}>
              {trip.meet.back}.
            </T>
          </Section>

          <Section title="Getting there">
            <Row gap={12} align="flex-start" style={{ backgroundColor: C.subtle, borderRadius: R.lg, padding: 14 }}>
              <Icon name="info" size={20} color={C.infoText} />
              <Stack gap={4} style={{ flex: 1 }}>
                <T bold size={16}>
                  {trip.transport.title}
                </T>
                <T size={15}>{trip.transport.detail}</T>
              </Stack>
            </Row>
          </Section>

          <Section title="Good to know">
            <Bullets items={trip.goodToKnow} />
          </Section>
        </Stack>
      </ScrollView>

      {/* Keep the price and the primary action within thumb reach (F6) */}
      <View style={[s.bar, { paddingBottom: insets.bottom + 12 }]}>
        <Stack gap={0} style={{ flex: 1 }}>
          <T bold size={20}>
            CAD {money(perPerson)}
          </T>
          <T muted size={13}>
            your share{isGoing ? '' : ' if you join'}
          </T>
        </Stack>
        <Button variant={cta.variant} onPress={cta.onPress} style={{ flex: 1.3 }}>
          {cta.label}
        </Button>
      </View>

      <JoinSheet
        open={modal === 'join'}
        view={view}
        onClose={() => setModal(null)}
        onConfirm={() => {
          setModal(null);
          actions.join(trip.id);
          // Let the sheet finish closing before the confirmation screen slides in.
          setTimeout(() => router.push(`/trip/${trip.id}/joined`), 250);
        }}
      />

      <Sheet open={modal === 'waitlist'} onClose={() => setModal(null)}>
        <T bold size={24}>
          Join the waitlist?
        </T>
        <T>
          {trip.title} is full ({confirmed} / {trip.max}). You’ll be <T bold>#{view.waitlistPosition}</T> in line.
        </T>
        <Bullets items={['Joining the waitlist does not reserve a place.', 'You’re not added to the cost split until you accept an offered place.', 'You can leave the waitlist at any time.']} />
        <Button
          block
          onPress={() => {
            actions.joinWaitlist(trip.id);
            setModal(null);
            toast(`You’re #${view.waitlistPosition} on the waitlist`);
          }}
        >
          Join waitlist
        </Button>
        <Button variant="neutral" block onPress={() => setModal(null)}>
          Not now
        </Button>
      </Sheet>

      {/* Destructive dialog: the safe choice comes first (F1) */}
      <Sheet open={modal === 'leave'} onClose={() => setModal(null)}>
        <T bold size={24}>
          Leave {trip.title}?
        </T>
        <T>
          {first(organizer)} will be notified and your place opens up{trip.waitlistAhead ? ' for the next student on the waitlist' : ''}. The group will be {confirmed - 1} of {trip.max}
          {confirmed - 1 < trip.min ? `, below the minimum of ${trip.min}` : ''}, so each remaining share rises to {money(groupTotal / Math.max(1, confirmed - 1))}.
        </T>
        <T muted size={14}>
          You can rejoin later while places remain.
        </T>
        <Button variant="neutral" block onPress={() => setModal(null)}>
          Keep my place
        </Button>
        <Button
          variant="dangerSolid"
          block
          onPress={() => {
            actions.leave(trip.id);
            setModal(null);
            toast(`You left ${trip.title}`, { label: 'Undo', onClick: () => actions.restore(trip.id, 'confirmed') });
          }}
        >
          Leave trip
        </Button>
      </Sheet>
    </View>
  );
}

function Stop({ time, title, note, accent }: { time: string; title: string; note?: string; accent?: boolean }) {
  return (
    <Row gap={14} align="flex-start">
      <View style={{ alignItems: 'center', width: 14, paddingTop: 5 }}>
        <View style={[s.dot, accent && { backgroundColor: C.successText, borderColor: C.successText }]} />
      </View>
      <Stack gap={2} style={{ flex: 1, paddingBottom: 14 }}>
        <T bold size={13} color={accent ? C.successText : C.muted}>
          {time}
        </T>
        <T bold size={16} lh={1.3}>
          {title}
        </T>
        {note && (
          <T muted size={14}>
            {note}
          </T>
        )}
      </Stack>
    </Row>
  );
}

/* ---------------- Review your place (sheet) ---------------- */
function JoinSheet({ open, view, onClose, onConfirm }: { open: boolean; view: TripView; onClose: () => void; onConfirm: () => void }) {
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState(false);
  const { trip, perPerson, confirmed, groupTotal, currentShare, splitBy } = view;
  const organizer = PEOPLE[trip.organizerId];
  const close = () => {
    setConsent(false);
    setError(false);
    onClose();
  };

  return (
    <Sheet open={open} onClose={close}>
      <Stack gap={4}>
        <T bold size={26}>
          Join this trip?
        </T>
        <T muted size={15}>
          {trip.title} · {trip.dateLabel}
          {'\n'}Meet {trip.meet.place}, {trip.meet.time} · {trip.meet.back}
        </T>
      </Stack>
      <View style={{ backgroundColor: C.subtle, borderRadius: R.lg, padding: 16, gap: 8 }}>
        <T bold size={22}>
          Your share: CAD {money(perPerson)}
        </T>
        <T size={15}>
          {money(groupTotal)} group total split {splitBy} ways ·{' '}
          {trip.costs
            .filter((c) => c.total > 0)
            .map((c) => `${c.label.split(' · ')[0]} ${money(c.total / splitBy)}`)
            .join(' · ')}
        </T>
        {currentShare > perPerson && (
          <T bold size={14} color={C.successText}>
            You joining lowers everyone’s share from {money(currentShare)} to {money(perPerson)}.
          </T>
        )}
        <T muted size={13}>
          No payment now. {trip.excluded} not included.
        </T>
      </View>
      <Bullets
        items={[`You’ll be participant ${confirmed + 1} of ${trip.max}. ${first(organizer)} will be notified.`, 'The trip chat and exact pickup details unlock as soon as you confirm.', SHARE_RULE]}
      />
      <Checkbox
        checked={consent}
        error={error}
        onChange={(v) => {
          setConsent(v);
          setError(false);
        }}
      >
        <T bold size={15}>
          I agree to the schedule, meeting at {trip.meet.place} at {trip.meet.time}, and a CAD {money(perPerson)} share.
        </T>
      </Checkbox>
      {error && (
        <T bold size={14} color={C.dangerText} style={{ marginTop: -8 }}>
          Agree to the plan to continue.
        </T>
      )}
      <Button
        block
        onPress={() => {
          if (!consent) {
            setError(true);
            return;
          }
          setConsent(false);
          onConfirm();
        }}
      >
        Confirm & join
      </Button>
      <Button variant="neutral" block onPress={close}>
        Not yet — back to trip details
      </Button>
    </Sheet>
  );
}

const s = StyleSheet.create({
  hero: { height: 460 },
  roundBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: 'rgba(255,255,255,0.94)', alignItems: 'center', justifyContent: 'center', ...shadow.card },
  save: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 42, paddingHorizontal: 14, borderRadius: 100, backgroundColor: 'rgba(255,255,255,0.94)', ...shadow.card },
  card: { backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, borderRadius: R.xl, padding: 18, gap: 14 },
  note: { backgroundColor: C.successSurface, borderRadius: R.md, padding: 12 },
  person: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8, marginHorizontal: -8, borderRadius: 14 },
  timeline: { borderLeftWidth: 0 },
  dot: { width: 12, height: 12, borderRadius: 6, borderWidth: 2, borderColor: C.accent, backgroundColor: C.surface },
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 12,
    backgroundColor: C.surface,
    borderTopWidth: 1,
    borderTopColor: C.line,
    ...shadow.float,
  },
});
