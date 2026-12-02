import * as Clipboard from 'expo-clipboard';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useToast } from '../../components/Overlays';
import { StatusTag, TripMedia } from '../../components/TripCard';
import { Banner, Button, Chip, ChipScroller, go, Row, Segmented, Stack, T, TabTitle, Tag, TextLink, tap } from '../../components/ui';
import { PEOPLE, tripPhoto, type Photo } from '../../data/trips';
import { longDate, money, useDerived, useStore, useTripActions, useTrips, type OrganizerFilter, type TripView } from '../../state/store';
import { C, R, shadow, type Tone } from '../../theme';

type Tab = 'confirmed' | 'interested' | 'organizing' | 'declined';

const LEADS: Record<Tab, string> = {
  confirmed: 'Trips you’re going on — as a participant or as the organizer.',
  interested: 'Saved or waitlisted. Saving never holds a place — only confirming does.',
  organizing: 'Every trip you lead stays here: pending, confirmed, closed or still a draft.',
  declined: 'Invitations you declined and trips you left. You’re not in their capacity or cost split.',
};

function TripShell({ children, media, onPress }: { children: ReactNode; media?: { image?: Photo; tone: string; label: string }; onPress?: () => void }) {
  return (
    <View style={s.card}>
      {media && (
        <Pressable onPress={onPress} disabled={!onPress}>
          <TripMedia image={media.image} tone={media.tone} label={media.label} style={{ height: 140 }} />
        </Pressable>
      )}
      <Stack gap={12} style={{ padding: 18 }}>
        {children}
      </Stack>
    </View>
  );
}

function Title({ children, to }: { children: string; to?: string }) {
  return (
    <T bold size={22} lh={1.25} onPress={to ? () => go(to) : undefined} style={to ? { textDecorationLine: 'underline', textDecorationColor: C.line } : undefined}>
      {children}
    </T>
  );
}

function Empty({ title, body, children }: { title: string; body: string; children?: ReactNode }) {
  return (
    <TripShell>
      <T bold size={20}>
        {title}
      </T>
      <T muted>{body}</T>
      {children && <Row gap={10}>{children}</Row>}
    </TripShell>
  );
}

/** Participant trip card used by the Going / Saved / Declined tabs. */
function ParticipantCard({ view, actions }: { view: TripView; actions: ReactNode }) {
  const { trip, status, confirmed, perPerson, full } = view;
  return (
    <TripShell media={{ image: trip.image as never, tone: trip.tone, label: trip.destination.split(',')[0] }} onPress={() => go(`/trip/${trip.id}`)}>
      <Row between gap={8} wrap>
        <StatusTag status={status} full={full} />
        <T bold muted size={13}>
          by {PEOPLE[trip.organizerId].name}
        </T>
      </Row>
      <Title to={`/trip/${trip.id}`}>{trip.title}</Title>
      <T muted size={15}>
        {trip.dateLabel} · Meet {trip.meet.place}, {trip.meet.time}
      </T>
      <T bold size={17}>
        CAD {money(perPerson)} your share · {confirmed} of {trip.max} going
        {status === 'waitlisted' ? ` · #${view.waitlistPosition} on the waitlist` : ''}
      </T>
      <Stack gap={8}>{actions}</Stack>
    </TripShell>
  );
}

/* ---------- Laurentians cabin weekend organizer card ---------- */
function CabinOrganizerCard() {
  const { state } = useStore();
  const { statusLabel, statusTone, cabinConfirmed, cabinPerPerson, cabinIncreaseResolved, cabinAcceptances } = useDerived();
  const waiting = cabinAcceptances.filter((a) => !a.accepted).length;
  const st = state.organizerState;
  const callout: { tone: Tone; title?: string; body: string } | null =
    st === 'pending'
      ? cabinIncreaseResolved
        ? { tone: 'success', title: 'Ready to finalize · Minimum group size reached', body: `${cabinConfirmed} people are going. The trip stays Pending until you finalize it.` }
        : {
            tone: 'warn',
            title: `Lucas left · ${waiting} still to accept the new $112.50 share`,
            body: 'You can finalize once everyone accepts — or offer the open place to Jules to keep everyone at $90.',
          }
      : st === 'confirmed'
        ? { tone: 'success', body: 'You finalized this trip. It also appears under Going with your organizer role.' }
        : { tone: 'neutral', body: 'Closed to new joins · Your participants, trip chat and agreed plan remain active.' };
  return (
    <TripShell media={{ image: tripPhoto('laurentians-cabin') as never, tone: 'linear-gradient(135deg, #2f4a3a, #6a8f5e)', label: 'Laurentians' }} onPress={() => go('/organizer')}>
      <Row gap={6} wrap>
        <Tag>You’re the organizer</Tag>
        <Tag tone={statusTone}>{statusLabel}</Tag>
      </Row>
      <Title to="/organizer">Laurentians cabin weekend</Title>
      <T muted size={15}>
        December 5–6, 2026 · {cabinConfirmed} / 5 confirmed · Minimum 3
      </T>
      <T bold size={18}>
        CAD {money(cabinPerPerson)} / person · $450 total
      </T>
      {callout && (
        <Banner tone={callout.tone}>
          <Stack gap={2}>
            {callout.title && (
              <T bold size={15} color={callout.tone === 'warn' ? C.warnText : C.successText}>
                {callout.title}
              </T>
            )}
            <T size={14}>{callout.body}</T>
          </Stack>
        </Banner>
      )}
      {st === 'pending' && cabinIncreaseResolved && <Button to="/organizer/confirm">Finalize trip</Button>}
      <Row gap={10}>
        <Button variant={st === 'pending' && cabinIncreaseResolved ? 'secondary' : 'primary'} to="/organizer" style={{ flex: 1 }}>
          {st === 'pending' && !cabinIncreaseResolved ? 'Resolve cost change' : 'Manage trip'}
        </Button>
        <Button variant="secondary" to="/chat/laurentians-cabin" style={{ flex: 1 }}>
          Trip chat
        </Button>
      </Row>
    </TripShell>
  );
}

/* ---------------- Tab bodies ---------------- */
function Confirmed({ onOrganizing }: { onOrganizing: () => void }) {
  const { state } = useStore();
  const joined = useTrips().filter((v) => v.status === 'confirmed');
  return (
    <>
      <T bold size={20}>
        Trips you joined
      </T>
      {joined.length ? (
        joined.map((v) => (
          <ParticipantCard
            key={v.trip.id}
            view={v}
            actions={
              <Row gap={10}>
                <Button to={`/chat/${v.trip.id}`} style={{ flex: 1 }}>
                  Trip chat
                </Button>
                <Button variant="secondary" to={`/trip/${v.trip.id}`} style={{ flex: 1 }}>
                  Details
                </Button>
              </Row>
            }
          />
        ))
      ) : (
        <Empty title="No joined trips yet" body="When you confirm a place on a trip it appears here, with its chat and plan. Saved trips live under Saved.">
          <Button onPress={() => go('/home')} style={{ flex: 1 }}>
            Find trips
          </Button>
        </Empty>
      )}
      <T bold size={20}>
        Trips you organize
      </T>
      {state.organizerState === 'pending' ? (
        <Empty title="No confirmed trips you organize yet" body="Laurentians cabin weekend is ready for you to confirm. Drafts and pending trips live in Organizing.">
          <Button variant="secondary" onPress={onOrganizing} style={{ flex: 1 }}>
            See Organizing
          </Button>
        </Empty>
      ) : (
        <CabinOrganizerCard />
      )}
    </>
  );
}

function Interested() {
  const actions = useTripActions();
  const toast = useToast();
  const saved = useTrips().filter((v) => v.status === 'interested' || v.status === 'waitlisted');
  if (!saved.length)
    return (
      <Empty title="Nothing saved yet" body="Use “Save as interested” on any trip to keep it here without holding a place.">
        <Button onPress={() => go('/home')} style={{ flex: 1 }}>
          Find trips
        </Button>
      </Empty>
    );
  return (
    <>
      {saved.map((v) => (
        <ParticipantCard
          key={v.trip.id}
          view={v}
          actions={
            v.status === 'waitlisted' ? (
              <>
                <Button variant="secondary" to={`/trip/${v.trip.id}`}>
                  View trip
                </Button>
                <TextLink
                  onPress={() => {
                    actions.leaveWaitlist(v.trip.id);
                    toast('You left the waitlist');
                  }}
                >
                  Leave waitlist
                </TextLink>
              </>
            ) : (
              <>
                <Button to={`/trip/${v.trip.id}`}>{v.full ? 'View & join waitlist' : 'Review & join'}</Button>
                <TextLink
                  onPress={() => {
                    actions.unsave(v.trip.id);
                    toast(`Removed ${v.trip.title}`, { label: 'Undo', onClick: () => actions.restore(v.trip.id, 'interested') });
                  }}
                >
                  Remove from Saved
                </TextLink>
              </>
            )
          }
        />
      ))}
    </>
  );
}

const FILTERS: { id: OrganizerFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'confirmed', label: 'Finalized' },
  { id: 'closed', label: 'Closed' },
];

function Organizing() {
  const { state, set } = useStore();
  const { perPersonDisplay, showLaurentians, showOttawa } = useDerived();
  const toast = useToast();
  const { published, draft } = state;
  const empty = !showLaurentians && !showOttawa;
  const ottawa = { image: tripPhoto('ottawa') as never, tone: 'linear-gradient(135deg, #4a2f3a, #a05a6a)', label: 'Ottawa' };

  return (
    <>
      {published && (
        <Banner icon="verified">
          <Stack gap={8}>
            <T bold size={15} color={C.successText}>
              {draft.title} is published · Verified McGill students can now find and join it.
            </T>
            <Button
              small
              variant="secondary"
              style={{ alignSelf: 'flex-start' }}
              onPress={() => {
                Clipboard.setStringAsync('https://travelbuddy.app/t/ottawa-dec12').catch(() => {});
                toast('Invite link copied');
              }}
            >
              Copy invite link
            </Button>
          </Stack>
        </Banner>
      )}
      <T muted size={14}>
        Your role: organizer. Participants confirming their place does not confirm the trip — you decide when it goes ahead.
      </T>
      <ChipScroller>
        {FILTERS.map((f) => (
          <Chip key={f.id} dark label={f.label} selected={state.filter === f.id} onPress={() => set({ filter: f.id })} />
        ))}
      </ChipScroller>
      <Button variant="secondary" icon="plus" to="/create/destination">
        Create a trip
      </Button>

      {showLaurentians && <CabinOrganizerCard />}

      {showOttawa &&
        (published ? (
          <TripShell media={ottawa}>
            <Row gap={6} wrap>
              <Tag>You’re the organizer</Tag>
              <Tag tone="warn">Pending · Waiting for participants</Tag>
            </Row>
            <Title>{draft.title}</Title>
            <T muted size={15}>
              {longDate(draft.departure)} · Minimum {draft.min} · Maximum {draft.max}
            </T>
            <Stack gap={6}>
              <T bold>1 of {draft.min} needed confirmed</T>
              <View style={s.progress}>
                <View style={[s.progressFill, { width: `${100 / draft.min}%` }]} />
              </View>
            </Stack>
            <T bold size={17}>
              {perPersonDisplay} · estimated share
            </T>
            <Button disabled>Finalize trip</Button>
            <T muted size={13}>
              Unlocks when {draft.min} people are going ({draft.min - 1} more needed).
            </T>
          </TripShell>
        ) : (
          <TripShell media={ottawa}>
            <Tag>Draft · Not published yet</Tag>
            <Title>{draft.title}</Title>
            <T muted size={15}>
              {longDate(draft.departure)} · Minimum {draft.min} · Maximum {draft.max}
            </T>
            <T muted size={15}>
              Finish the plan and publish before collecting participant confirmations.
            </T>
            <T bold size={17}>
              {perPersonDisplay} · estimated share
            </T>
            <Button to="/create/review">Continue planning</Button>
          </TripShell>
        ))}

      {empty && (
        <Empty title="No trips with this status yet" body="Confirm a ready trip to move it into Finalized. Close a finalized trip to stop new joins. Drafts appear under All.">
          <Button variant="secondary" onPress={() => set({ filter: 'all' })} style={{ flex: 1 }}>
            Show all
          </Button>
        </Empty>
      )}
    </>
  );
}

function Declined() {
  const left = useTrips().filter((v) => v.status === 'declined');
  return (
    <>
      {left.map((v) => (
        <ParticipantCard
          key={v.trip.id}
          view={v}
          actions={
            <Button variant="secondary" to={`/trip/${v.trip.id}`}>
              {v.full ? 'View trip' : 'View trip · rejoin'}
            </Button>
          }
        />
      ))}
      <TripShell>
        <Tag>Declined invitation · No place held</Tag>
        <Title>Ottawa day trip</Title>
        <T muted size={15}>
          November 7, 2026 · Invited by Chloé Gagnon
        </T>
        <T size={15}>You declined this invitation, so you’re not included in the group’s capacity or cost split.</T>
      </TripShell>
      <Button onPress={() => go('/discover')}>Find your next adventure</Button>
    </>
  );
}

/* ---------------- 09 My trips ---------------- */
export default function MyTrips() {
  const params = useLocalSearchParams<{ tab?: Tab }>();
  const [tab, setTab] = useState<Tab>(params.tab ?? 'confirmed');
  const d = useDerived();

  // Deep links such as "/trips?tab=organizing" (after publishing or finalizing) pick the segment.
  useEffect(() => {
    if (params.tab) setTab(params.tab);
  }, [params.tab]);

  return (
    <View style={{ flex: 1, backgroundColor: C.page }}>
      <TabTitle title={tab === 'organizing' ? 'Trips you organize' : 'My trips'} lead={LEADS[tab]} />
      <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4 }}>
        <Segmented
          options={[
            { id: 'confirmed', label: 'Going', count: d.confirmedTabCount },
            { id: 'interested', label: 'Saved', count: d.interestedTabCount },
            { id: 'organizing', label: 'Organizing', count: d.organizingTabCount },
            { id: 'declined', label: 'Declined', count: d.declinedTabCount },
          ]}
          value={tab}
          onChange={(t) => {
            tap();
            setTab(t);
          }}
        />
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 40 }}>
        {tab === 'confirmed' && <Confirmed onOrganizing={() => setTab('organizing')} />}
        {tab === 'interested' && <Interested />}
        {tab === 'organizing' && <Organizing />}
        {tab === 'declined' && <Declined />}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: C.surface, borderRadius: R.xl, borderWidth: 1, borderColor: C.lineSoft, overflow: 'hidden', ...shadow.card },
  progress: { height: 8, borderRadius: 4, backgroundColor: C.subtle, overflow: 'hidden' },
  progressFill: { height: 8, borderRadius: 4, backgroundColor: C.accent },
});
