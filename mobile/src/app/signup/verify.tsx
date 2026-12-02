import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, TextInput, type TextInputInstance } from 'react-native';
import { Banner, Button, Card, Header, PageTitle, Row, Screen, T, TextLink } from '../../components/ui';
import { C, F, R } from '../../theme';
import { EMAIL } from '../../data/trips';

/* ---------------- 02b Enter verification code (Figma 4002:162) ---------------- */
export default function VerifyCode() {
  const [digits, setDigits] = useState(['2', '8', '4', '1', '6', '9']);
  const refs = useRef<(TextInputInstance | null)[]>([]);
  const complete = digits.every((d) => /^\d$/.test(d));

  const setDigit = (i: number, v: string) => {
    const d = v.replace(/\D/g, '').slice(-1);
    setDigits((prev) => prev.map((x, j) => (j === i ? d : x)));
    if (d && i < 5) refs.current[i + 1]?.focus();
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <Screen header={<Header title="Verify email" />}>
        <PageTitle step={[2, 3]} title="Verify your university email" lead="Enter the six-digit code from your university inbox." />
        <Card>
          <Banner icon="verified">McGill University · Email verification</Banner>
          <T bold size={22}>
            Your verification code
          </T>
          <T muted>Sent to {EMAIL}</T>
          <Row gap={8} style={{ justifyContent: 'space-between' }}>
            {digits.map((d, i) => (
              <TextInput
                key={i}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                style={[s.digit, d ? { borderColor: C.ink } : null]}
                keyboardType="number-pad"
                accessibilityLabel={`Digit ${i + 1}`}
                value={d}
                maxLength={2}
                selectTextOnFocus
                onChangeText={(v) => setDigit(i, v)}
                onKeyPress={(e) => {
                  if (e.nativeEvent.key === 'Backspace' && !digits[i] && i > 0) refs.current[i - 1]?.focus();
                }}
              />
            ))}
          </Row>
          <T muted size={14}>
            Code expires in 09:42. Keep this screen open.
          </T>
          <Button block disabled={!complete} onPress={() => router.push('/signup/verified')}>
            Verify email
          </Button>
          <TextLink onPress={() => router.back()}>Didn’t receive a code? Resend</TextLink>
          <TextLink to="/signup">Use a different university email</TextLink>
        </Card>
      </Screen>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  digit: { flex: 1, height: 58, borderRadius: R.md, borderWidth: 1, borderColor: C.line, backgroundColor: C.surface, textAlign: 'center', fontFamily: F.bold, fontSize: 24, color: C.ink },
});
