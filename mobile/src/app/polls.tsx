import { router } from 'expo-router';
import { View } from 'react-native';
import { Banner, Button, Card, Header, PageTitle, Row, Screen, T } from '../components/ui';
import { C, R } from '../theme';

/* ---------------- 16 Polls · Coming soon (4002:570) ---------------- */
export default function Polls() {
  return (
    <Screen header={<Header title="Trip polls" />}>
      <PageTitle title="Decide together" lead="Date and destination polls will live right inside your trip chat." />
      <Card>
        <Banner icon="clock">Coming soon · Inside trip chat</Banner>
        <T bold size={24} lh={1.3}>
          Which day works for everyone?
        </T>
        <T muted size={15}>
          Preview · This poll isn’t open for voting yet.
        </T>
        {(
          [
            ['Saturday, Dec 5', '3 votes · 75%', 75],
            ['Sunday, Dec 6', '1 vote · 25%', 25],
          ] as const
        ).map(([day, votes, pct]) => (
          <View key={day} style={{ borderRadius: R.md, borderWidth: 1, borderColor: C.line, overflow: 'hidden', padding: 14 }}>
            <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${pct}%`, backgroundColor: C.successSurface }} />
            <Row between>
              <T bold size={17}>
                {day}
              </T>
              <T muted>{votes}</T>
            </Row>
          </View>
        ))}
        <T size={16}>Date and destination polls will help your group choose a plan without a long message thread.</T>
        <Button variant="secondary" icon="arrowLeft" onPress={() => router.back()}>
          Back to chats
        </Button>
      </Card>
    </Screen>
  );
}
