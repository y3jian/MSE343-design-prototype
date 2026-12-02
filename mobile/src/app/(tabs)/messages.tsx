import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Icon } from '../../components/Icon';
import { TripMedia } from '../../components/TripCard';
import { go, Row, Stack, T, TabTitle, tap } from '../../components/ui';
import { tripPhoto } from '../../data/trips';
import { useStore } from '../../state/store';
import { useThreads } from '../../state/threads';
import { C, R } from '../../theme';

/* ---------------- 12 Messages · one conversation per trip ---------------- */
export default function Messages() {
  const threads = useThreads();
  const { state } = useStore();

  return (
    <View style={{ flex: 1, backgroundColor: C.page }}>
      <TabTitle title="Messages" lead="One trip. One thread. Everything your group needs, together." />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 40 }}>
        {threads.map((t) => {
          const sent = state.sent[t.id] ?? [];
          const last = sent[sent.length - 1];
          return (
            <Pressable
              key={t.id}
              onPress={() => {
                tap();
                go(`/chat/${t.id}`);
              }}
              style={({ pressed }) => [s.row, pressed && { backgroundColor: C.subtle }]}
              accessibilityRole="button"
            >
              <TripMedia image={tripPhoto(t.id)} tone="linear-gradient(135deg, #2f4a3a, #6a8f5e)" style={s.thumb} />
              <Stack gap={2} style={{ flex: 1 }}>
                <Row between gap={8}>
                  <T bold size={16} numberOfLines={1} style={{ flex: 1 }}>
                    {t.title}
                  </T>
                  <T muted size={12}>
                    {t.people} going
                  </T>
                </Row>
                {t.alert && !last ? (
                  <T bold size={14} color={C.warnText} numberOfLines={1}>
                    {t.alert}
                  </T>
                ) : (
                  <T muted size={14} numberOfLines={1}>
                    {last ? `You: ${last.text}` : t.preview}
                  </T>
                )}
              </Stack>
              {t.alert && <View style={s.alertDot} />}
            </Pressable>
          );
        })}
        <T muted size={13} style={{ paddingHorizontal: 4 }}>
          Students join a trip’s chat when they confirm their place.
        </T>

        <T bold size={18} style={{ marginTop: 16 }}>
          Planning together
        </T>
        {[
          ['Trip polls', 'Decide dates and places inside the chat', '/polls'],
          ['Trip reviews', 'Rate a trip after you’re back', '/reviews'],
        ].map(([title, body, to]) => (
          <Pressable key={to} onPress={() => go(to)} style={({ pressed }) => [s.row, pressed && { backgroundColor: C.subtle }]}>
            <Stack gap={2} style={{ flex: 1 }}>
              <Row gap={8}>
                <T bold>{title}</T>
                <View style={s.soon}>
                  <T bold size={11} color={C.muted}>
                    COMING SOON
                  </T>
                </View>
              </Row>
              <T muted size={14}>
                {body}
              </T>
            </Stack>
            <Icon name="chevronRight" size={18} color={C.faint} />
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: R.lg, backgroundColor: C.surface, borderWidth: 1, borderColor: C.lineSoft },
  thumb: { width: 52, height: 52, borderRadius: 26 },
  alertDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.accent },
  soon: { backgroundColor: C.subtle, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
});
