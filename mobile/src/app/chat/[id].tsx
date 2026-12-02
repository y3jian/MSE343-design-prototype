import { Image } from 'expo-image';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '../../components/Icon';
import { Button, Card, go, Header, Row, Screen, Stack, T, TextLink } from '../../components/ui';
import { tripPhoto } from '../../data/trips';
import { clockLabel, useStore, useTrip } from '../../state/store';
import { useThreads } from '../../state/threads';
import { C, F, R } from '../../theme';

/* ---------------- 12 / 12b Trip chat ---------------- */
export default function Chat() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const threads = useThreads();
  const lockedTrip = useTrip(id);
  const { state, set } = useStore();
  const insets = useSafeAreaInsets();
  const [draft, setDraft] = useState('');
  const scroll = useRef<ScrollViewInstance>(null);
  const thread = threads.find((t) => t.id === id);
  const sent = (id && state.sent[id]) || [];

  useEffect(() => {
    if (sent.length) setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 50);
  }, [sent.length]);

  if (!thread) {
    // Saved-but-not-joined trips: the chat stays locked (12b).
    if (!lockedTrip) return <Redirect href="/messages" />;
    return (
      <Screen header={<Header title="Trip chat" />}>
        <Card>
          <Row gap={8}>
            <Icon name="lock" size={20} />
            <T bold size={22}>
              Join the trip to chat
            </T>
          </Row>
          <T size={16}>Only students going on {lockedTrip.trip.title} can see this chat. Saving a trip as interested doesn’t unlock it.</T>
          <Button to={`/trip/${lockedTrip.trip.id}`}>{`Review ${lockedTrip.trip.city} trip`}</Button>
        </Card>
      </Screen>
    );
  }

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    set((st) => ({ sent: { ...st.sent, [thread.id]: [...(st.sent[thread.id] ?? []), { text, time: clockLabel() }] } }));
    setDraft('');
  };
  const photo = tripPhoto(thread.id);
  const messages = [...thread.messages, ...sent.map((m) => ({ who: `You · ${m.time}`, text: m.text, mine: true }))];

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: C.page }}>
      <Header title={thread.title} subtitle={`${thread.people} going · only trip members can see this`} />
      <ScrollView ref={scroll} contentContainerStyle={{ padding: 16, gap: 12 }} keyboardShouldPersistTaps="handled">
        <Pressable onPress={() => go(thread.pinned.detailsTo)} style={s.pinned}>
          {photo && <Image source={photo} style={s.pinnedPhoto} contentFit="cover" />}
          <Stack gap={3} style={{ flex: 1 }}>
            <Row gap={4}>
              <Icon name="pin" size={13} color={C.muted} />
              <T bold muted size={12} style={{ letterSpacing: 0.4 }}>
                PINNED
              </T>
            </Row>
            <T bold size={15}>
              {thread.pinned.when}
            </T>
            <T muted size={13}>
              {thread.pinned.meta}
            </T>
            <TextLink onPress={() => go(thread.pinned.detailsTo)} size={14} icon="arrowRight">
              View trip details
            </TextLink>
          </Stack>
        </Pressable>
        <T muted size={12} center>
          Today
        </T>
        {messages.map((m, i) => (
          <View key={i} style={[s.bubble, m.mine ? s.mine : s.theirs]}>
            <T bold size={12} color={m.mine ? 'rgba(255,255,255,0.75)' : C.muted}>
              {m.who}
            </T>
            <T size={16} color={m.mine ? '#fff' : C.ink}>
              {m.text}
            </T>
          </View>
        ))}
      </ScrollView>
      <View style={[s.composer, { paddingBottom: insets.bottom + 8 }]}>
        <TextInput style={s.input} value={draft} onChangeText={setDraft} placeholder="Message your group…" placeholderTextColor={C.faint} multiline accessibilityLabel="Message" />
        <Pressable onPress={send} disabled={!draft.trim()} style={[s.send, !draft.trim() && { opacity: 0.35 }]} accessibilityLabel="Send">
          <Icon name="send" size={19} color="#fff" />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  pinned: { flexDirection: 'row', gap: 12, padding: 12, borderRadius: R.lg, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  pinnedPhoto: { width: 64, height: 88, borderRadius: 10 },
  bubble: { maxWidth: '84%', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 18, gap: 2 },
  theirs: { alignSelf: 'flex-start', backgroundColor: C.surface, borderWidth: 1, borderColor: C.lineSoft, borderBottomLeftRadius: 6 },
  mine: { alignSelf: 'flex-end', backgroundColor: C.ink, borderBottomRightRadius: 6 },
  composer: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, paddingHorizontal: 12, paddingTop: 8, backgroundColor: C.surface, borderTopWidth: 1, borderTopColor: C.line },
  input: {
    flex: 1,
    maxHeight: 120,
    minHeight: 42,
    backgroundColor: C.page,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: C.line,
    paddingHorizontal: 16,
    paddingTop: 11,
    paddingBottom: 11,
    fontFamily: F.regular,
    fontSize: 16,
    color: C.ink,
  },
  send: { width: 42, height: 42, borderRadius: 21, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' },
});
