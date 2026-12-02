import { Banner, Button, Card, Header, PageTitle, Screen, T, TextLink } from '../../components/ui';
import { EMAIL } from '../../data/trips';

/* ---------------- 02a Code sent (Figma 4002:138) ---------------- */
export default function CodeSent() {
  return (
    <Screen header={<Header title="Verify email" />}>
      <PageTitle step={[2, 3]} title="Check your university inbox" lead={`We sent a verification code to ${EMAIL}.`} />
      <Card>
        <Banner icon="check">Code sent successfully</Banner>
        <T bold size={24} lh={1.3}>
          A small step toward your next big trip.
        </T>
        <T bold size={17}>
          {EMAIL}
        </T>
        <T muted size={16}>
          Check your inbox and spam folder for a six-digit code. The code expires in 10 minutes.
        </T>
        <Button block to="/signup/verify">
          Enter code
        </Button>
        <TextLink to="/signup">Wrong email? Change it</TextLink>
        <T muted size={14}>
          You can request a new code after 30 seconds.
        </T>
      </Card>
    </Screen>
  );
}
