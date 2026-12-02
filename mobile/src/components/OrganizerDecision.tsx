import { router } from 'expo-router';
import { View } from 'react-native';
import { PEOPLE } from '../data/trips';
import { CABIN_TOTAL, money, useDerived, useStore, type OrganizerState } from '../state/store';
import { C, R } from '../theme';
import { useToast } from './Overlays';
import { Banner, Bullets, Button, Card, Header, PageTitle, Screen, T } from './ui';

/** Why Finalize is locked, or null when it can go ahead (F17). */
export function useFinalizeBlocker() {
  const { cabinIncreaseResolved, cabinAcceptances } = useDerived();
  if (cabinIncreaseResolved) return null;
  const waiting = cabinAcceptances.filter((a) => !a.accepted).map((a) => PEOPLE[a.id].name.split(' ')[0]);
  return `Waiting for ${waiting.join(' and ')} to accept the new $112.50 share, or offer Lucas’s place to Jules to bring everyone back to $90.`;
}

/* ---------------- Finalize trip / Close trip ---------------- */
export function OrganizerDecision({ kind }: { kind: 'confirm' | 'close' }) {
  const { set, notify } = useStore();
  const { cabinConfirmed, cabinPerPerson } = useDerived();
  const blocker = useFinalizeBlocker();
  const toast = useToast();
  const finalize = kind === 'confirm';
  const next: OrganizerState = finalize ? 'confirmed' : 'closed';
  const blocked = finalize && !!blocker;

  return (
    <Screen header={<Header title={finalize ? 'Finalize trip' : 'Close trip'} />}>
      <PageTitle
        title={finalize ? 'Ready to finalize your trip?' : 'Close this trip to new joins?'}
        lead={finalize ? 'Finalizing is your decision as organizer. Participants have already confirmed their own places.' : 'Your group stays as it is; nobody new can join.'}
      />
      <Card>
        <T bold size={24}>
          Laurentians cabin weekend
        </T>
        <T bold size={16}>
          You’re the organizer · December 5–6, 2026
        </T>
        <T size={16}>{cabinConfirmed} people going · Minimum 3 reached · Maximum 5</T>
        <T bold size={19}>
          CAD ${CABIN_TOTAL} total ÷ {cabinConfirmed} people = CAD {money(cabinPerPerson)} each
        </T>
        {blocked && <Banner tone="warn">{blocker!}</Banner>}
        <View style={{ backgroundColor: finalize ? C.successSurface : C.subtle, borderRadius: R.lg, padding: 16, gap: 10 }}>
          <T bold size={18}>
            {finalize ? 'What happens when you finalize' : 'What happens when you close'}
          </T>
          <Bullets
            items={
              finalize
                ? [
                    'The trip changes from Pending to Finalized and everyone going is notified.',
                    'It stays in Organizing and also appears under Going with your organizer role.',
                    'TravelBuddy doesn’t collect payment. The group settles costs directly.',
                  ]
                : ['The trip moves to Closed and new students can no longer join or waitlist.', 'Your group, chat and agreed shares stay unchanged.', 'This does not cancel the trip or remove anyone.']
            }
          />
        </View>
        {blocked ? (
          <Button block onPress={() => router.back()}>
            Resolve in Manage trip
          </Button>
        ) : (
          <Button
            block
            onPress={() => {
              set({ organizerState: next, filter: 'all' });
              notify(finalize ? 'organizer-confirmed' : 'organizer-closed', 'laurentians-cabin');
              toast(finalize ? 'Trip finalized · The group has been notified' : 'Trip closed to new joins');
              router.back();
            }}
          >
            {finalize ? 'Finalize trip' : 'Close trip'}
          </Button>
        )}
        <Button block variant="secondary" onPress={() => router.back()}>
          Cancel
        </Button>
      </Card>
    </Screen>
  );
}
