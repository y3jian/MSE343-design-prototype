import { Image } from 'expo-image';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';
import { Banner, Button, Card, Field, Header, PageTitle, Row, Screen, Stack, T, TextLink } from '../../components/ui';
import { C, R } from '../../theme';
import { EMAIL } from '../../data/trips';

/* ---------------- 02 Sign up (Figma 4002:114) ---------------- */
export default function SignUp() {
  const [email, setEmail] = useState(EMAIL);
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <Screen header={<Header title="Create account" />}>
        <PageTitle step={[1, 3]} title="Create your account" lead="Sign up with your McGill email so other students know you’re a student too." />
        <Card>
          <T bold size={22}>
            Plan trips with other McGill students
          </T>
          <Field
            label="University email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            hint="Use your university-issued email. Personal email addresses aren’t accepted."
          />
          <Field label="Password" defaultValue="travelbuddy1" secureTextEntry />
          <Field label="Confirm password" defaultValue="travelbuddy1" secureTextEntry hint="Use at least 8 characters, including a number." />
          <Button block to="/signup/code-sent">
            Send code
          </Button>
          <T muted size={13}>
            By continuing, you agree to the Terms of Service and Privacy Policy.
          </T>
          <TextLink to="/login">Already a member? Log in</TextLink>
        </Card>
        <Card>
          <Image source={require('../../../assets/trips/quebec-city.jpg')} style={{ height: 170, borderRadius: R.lg }} contentFit="cover" accessibilityLabel="Old Quebec in autumn" />
          <T bold size={24} lh={1.25}>
            Travel beyond your timetable
          </T>
          <T muted size={16}>
            Meet verified university students, split trip costs and plan something memorable.
          </T>
          <Banner icon="verified">University email verification required</Banner>
          <Stack gap={10}>
            {['Verify your email', 'Set up your travel profile', 'Find your people'].map((step, i) => (
              <Row key={step} gap={12}>
                <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: C.subtle, alignItems: 'center', justifyContent: 'center' }}>
                  <T bold size={14}>
                    {i + 1}
                  </T>
                </View>
                <T bold>{step}</T>
              </Row>
            ))}
          </Stack>
        </Card>
      </Screen>
    </KeyboardAvoidingView>
  );
}
