import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, Logo } from '../components/Icon';
import { Button, Checkbox, Field, Row, Stack, T, TextLink } from '../components/ui';
import { EMAIL } from '../data/trips';
import { C, F, R } from '../theme';

/* ---------------- Login (Figma 2:3) ---------------- */
export default function Login() {
  const insets = useSafeAreaInsets();
  const [showPw, setShowPw] = useState(false);
  const [remember, setRemember] = useState(true);
  const [email, setEmail] = useState(EMAIL);
  const [pw, setPw] = useState('travelbuddy');

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: C.page }}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 24 }} keyboardShouldPersistTaps="handled" bounces={false}>
        <View style={s.hero}>
          <Image source={require('../../assets/trips/mont-tremblant.jpg')} style={StyleSheet.absoluteFill} contentFit="cover" accessibilityLabel="Mont-Tremblant village in winter" />
          <LinearGradient colors={['rgba(20,14,8,0.35)', 'rgba(20,14,8,0)', 'rgba(20,14,8,0.8)']} locations={[0, 0.35, 1]} style={StyleSheet.absoluteFill} />
          <Row gap={10} style={{ position: 'absolute', top: insets.top + 12, left: 20 }}>
            <View style={s.logoChip}>
              <Logo size={26} color="#fff" />
            </View>
            <T bold size={20} color="#fff">
              TravelBuddy
            </T>
          </Row>
          <Stack gap={4} style={{ padding: 20, paddingBottom: 44 }}>
            <T bold size={17} color="#fff">
              Mont-Tremblant, 110 km from campus.
            </T>
            <T size={15} color="rgba(255,255,255,0.9)">
              Six McGill students are going on Nov 28. Find a trip that fits your schedule.
            </T>
          </Stack>
        </View>

        <View style={s.panel}>
          <Stack gap={6}>
            <T bold size={40} lh={1.1}>
              Login
            </T>
            <T bold size={18} muted>
              Welcome back to your campus travel community
            </T>
          </Stack>

          <Field label="University email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
          <View style={{ gap: 6 }}>
            <T bold size={15}>
              Password
            </T>
            <View style={s.pwWrap}>
              <TextInput value={pw} onChangeText={setPw} secureTextEntry={!showPw} style={s.pw} autoCapitalize="none" />
              <Pressable onPress={() => setShowPw((v) => !v)} hitSlop={10} accessibilityLabel={showPw ? 'Hide password' : 'Show password'} style={{ padding: 6 }}>
                <Icon name="eye" size={20} color={showPw ? C.ink : C.muted} />
              </Pressable>
            </View>
          </View>
          <Row between>
            <View style={{ flex: 1 }}>
              <Checkbox checked={remember} onChange={setRemember}>
                <T bold>Remember me</T>
              </Checkbox>
            </View>
            <View style={{ width: 16 }} />
            <TextLink size={15}>Forgot password?</TextLink>
          </Row>

          <Button block onPress={() => router.replace('/home')}>
            Login
          </Button>
          <Row gap={6} style={{ justifyContent: 'center' }}>
            <T muted>Don’t have an account?</T>
            <TextLink to="/signup">Sign up</TextLink>
          </Row>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  hero: { height: 340, justifyContent: 'flex-end', backgroundColor: '#23315c' },
  logoChip: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  panel: { marginTop: -24, backgroundColor: C.page, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, paddingTop: 28, gap: 18 },
  pwWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, borderRadius: R.md, paddingHorizontal: 14 },
  pw: { flex: 1, fontFamily: F.regular, fontSize: 17, color: C.ink, paddingVertical: 13 },
});
