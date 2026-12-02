import { router } from 'expo-router';
import { View } from 'react-native';
import { Banner, Button, Card, Header, PageTitle, Row, Screen, T } from '../components/ui';
import { C, R } from '../theme';

/* ---------------- 17 Reviews · Coming soon (4002:594) ---------------- */
export default function Reviews() {
  return (
    <Screen header={<Header title="Trip reviews" />}>
      <PageTitle title="Good trips deserve good words" lead="Post-trip reviews are on the way." />
      <Card>
        <Banner icon="clock">Coming soon · Available after a trip</Banner>
        <T bold size={26} lh={1.3}>
          How was your adventure?
        </T>
        <Row between>
          {[1, 2, 3, 4, 5].map((n) => (
            <View key={n} style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: C.subtle, alignItems: 'center', justifyContent: 'center' }}>
              <T bold muted size={22}>
                {n}
              </T>
            </View>
          ))}
        </Row>
        <Row between>
          <T muted size={14}>
            Not great
          </T>
          <T muted size={14}>
            Loved it
          </T>
        </Row>
        <View style={{ backgroundColor: C.subtle, borderRadius: R.lg, padding: 18, gap: 8 }}>
          <T bold size={19}>
            What made this trip memorable?
          </T>
          <T muted>You’ll be able to share a rating and a short review after your trip. Reviews are not open for submission yet.</T>
        </View>
        <Button variant="secondary" icon="arrowLeft" onPress={() => router.back()}>
          Back
        </Button>
      </Card>
    </Screen>
  );
}
