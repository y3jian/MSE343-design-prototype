import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, go, Segmented, Stack, T, TabTitle, TextLink } from '../../components/ui';
import { getTrip } from '../../data/trips';
import { useStore, type Notice } from '../../state/store';
import { C, R } from '../../theme';

/* ---------------- 13 Notifications ---------------- */
function describe(n: Notice): { title: string; body?: string; action?: { label: string; to: string }; tone?: 'warn' | 'success' } {
  const trip = getTrip(n.tripId);
  switch (n.kind) {
    case 'cost-change':
      return {
        title: 'Lucas left your Laurentians cabin weekend',
        body: 'As organizer: the $450 total would now be split 4 ways, so shares rise from $90 to $112.50. Your participants have been asked to accept the new share — or offer Lucas’s place to Jules on the waitlist to keep everyone at $90.',
        action: { label: 'Resolve in Manage trip', to: '/organizer' },
        tone: 'warn',
      };
    case 'verified':
      return { title: 'Your university email is verified', body: 'Welcome to the McGill travel community.' };
    case 'joined':
      return {
        title: `You’re confirmed for ${trip?.title}`,
        body: 'The organizer has been notified and the trip chat is open.',
        action: { label: 'Open trip chat', to: `/chat/${trip?.id}` },
        tone: 'success',
      };
    case 'left':
      return {
        title: `You left ${trip?.title}`,
        body: 'The organizer was notified and your place was released. It’s listed under Trips · Declined.',
        action: { label: 'View trip', to: `/trip/${trip?.id}` },
      };
    case 'waitlisted':
      return {
        title: `You’re on the waitlist for ${trip?.title}`,
        body: 'We’ll let you know as soon as a place opens. No place is held yet.',
        action: { label: 'View trip', to: `/trip/${trip?.id}` },
      };
    case 'published':
      return { title: 'Your trip is published', body: 'Verified students can now find and join it.', action: { label: 'View in Organizing', to: '/trips?tab=organizing' }, tone: 'success' };
    case 'organizer-confirmed':
      return { title: 'You finalized Laurentians cabin weekend', body: 'Everyone in the group has been notified.', action: { label: 'Manage trip', to: '/organizer' }, tone: 'success' };
    case 'organizer-closed':
      return { title: 'Laurentians cabin weekend is closed to new joins', action: { label: 'Manage trip', to: '/organizer' } };
    case 'spot-accepted':
      return {
        title: 'Jules accepted the open place',
        body: 'Laurentians cabin weekend is back to 5 travelers · CAD $90 each.',
        action: { label: 'Open trip chat', to: '/chat/laurentians-cabin' },
        tone: 'success',
      };
    case 'share-accepted':
      return {
        title: 'Amélie accepted the new $112.50 share',
        body: 'Laurentians cabin weekend · Everyone going has now agreed to the new share, so you can finalize the trip.',
        action: { label: 'Manage trip', to: '/organizer' },
        tone: 'success',
      };
    default:
      return { title: 'Update' };
  }
}

export default function Notifications() {
  const { state, set } = useStore();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const unread = state.notifications.filter((n) => !n.read).length;
  const list = state.notifications.filter((n) => filter === 'all' || !n.read);
  const markRead = (id: string) => set((s) => ({ notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) }));

  return (
    <View style={{ flex: 1, backgroundColor: C.page }}>
      <TabTitle title="Stay in the loop" eyebrow="Notifications" lead="Cost changes, confirmations and waitlist updates for every trip you’re part of." />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 40 }}>
        <Segmented
          options={[
            { id: 'all', label: 'All updates' },
            { id: 'unread', label: `Unread · ${unread}` },
          ]}
          value={filter}
          onChange={setFilter}
        />
        {unread > 0 && (
          <View style={{ alignSelf: 'flex-end' }}>
            <TextLink size={14} onPress={() => set((s) => ({ notifications: s.notifications.map((n) => ({ ...n, read: true })) }))}>
              Mark all as read
            </TextLink>
          </View>
        )}
        {list.length === 0 && (
          <T muted size={17} style={{ paddingVertical: 24 }} center>
            You’re all caught up.
          </T>
        )}
        {list.map((n) => {
          const d = describe(n);
          const stripe = d.tone === 'warn' ? C.warnText : d.tone === 'success' ? C.successText : C.line;
          return (
            <View key={n.id} style={[s.item, !n.read && { backgroundColor: '#fffdf9', borderColor: C.line }]}>
              <View style={[s.stripe, { backgroundColor: n.read ? 'transparent' : stripe }]} />
              <Stack gap={6} style={{ flex: 1, padding: 14, paddingLeft: 16 }}>
                <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
                  {!n.read && <View style={s.dot} accessibilityLabel="Unread" />}
                  <T bold size={16} lh={1.3} style={{ flex: 1 }}>
                    {d.title}
                  </T>
                </View>
                {d.body && <T size={15}>{d.body}</T>}
                <T muted size={13}>
                  {n.time}
                </T>
                {d.action && (
                  <Button
                    small
                    variant={n.read ? 'secondary' : 'primary'}
                    style={{ alignSelf: 'flex-start', marginTop: 4 }}
                    onPress={() => {
                      markRead(n.id);
                      go(d.action!.to);
                    }}
                  >
                    {d.action.label}
                  </Button>
                )}
              </Stack>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  item: { flexDirection: 'row', backgroundColor: C.surface, borderRadius: R.lg, borderWidth: 1, borderColor: C.lineSoft, overflow: 'hidden' },
  stripe: { width: 4 },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: C.accent, marginTop: 6 },
});
