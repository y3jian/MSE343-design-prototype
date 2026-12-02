import { Banner, Button, Card, Header, PageTitle, Screen, T } from '../../components/ui';
import { EMAIL } from '../../data/trips';

/* ---------------- 02c Email verified (Figma 4002:186) ---------------- */
export default function EmailVerified() {
  return (
    <Screen header={<Header title="Done" />}>
      <PageTitle step={[3, 3]} title="You’re verified, Sophia" lead="Your McGill University email is confirmed. Let’s make this trip yours." />
      <Card>
        <Banner icon="verified">Verified university student</Banner>
        <T bold size={26} lh={1.3}>
          Welcome to the McGill travel community.
        </T>
        <T bold size={17}>
          {EMAIL}
        </T>
        <T muted size={17}>
          Your verified badge will appear on your companion profile. Next, tell us what you study and how you like to travel.
        </T>
        <Button block to="/profile?onboarding=1">
          Set up profile
        </Button>
      </Card>
    </Screen>
  );
}
