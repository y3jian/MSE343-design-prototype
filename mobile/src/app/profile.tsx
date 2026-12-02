import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, View } from 'react-native';
import { Icon } from '../components/Icon';
import { useToast } from '../components/Overlays';
import { Avatar, Button, Card, Chip, Divider, Field, Header, PageTitle, Row, Screen, Segmented, Stack, T, TextLink } from '../components/ui';
import { useStore } from '../state/store';
import { C } from '../theme';

/* ---------------- 03 Profile setup (Figma 4002:210) ---------------- */
const INTEREST_OPTIONS = ['Culture', 'Food', 'Day trips', 'Nature', 'Outdoors', 'Adventure', 'Nightlife', 'Photography'];

export default function ProfileSetup() {
  const { onboarding: ob } = useLocalSearchParams<{ onboarding?: string }>();
  const onboarding = ob === '1';
  const toast = useToast();
  const { reset } = useStore();
  const [p, setP] = useState({
    name: 'Sophia Laurent',
    university: 'McGill University',
    program: 'BSc Computer Science',
    year: 'Year 2',
    exchange: 'no' as 'no' | 'yes',
    term: 'Fall 2026',
    min: '50',
    max: '120',
    interests: ['Culture', 'Food', 'Day trips', 'Nature'],
    languages: 'English, French',
  });
  type TextKey = 'name' | 'program' | 'year' | 'term' | 'min' | 'max' | 'languages';
  const bind = (k: TextKey) => ({ value: p[k], onChangeText: (v: string) => setP({ ...p, [k]: v }) });

  const resetDemo = () =>
    Alert.alert('Reset the demo?', 'Clears joined trips, messages, posts and notifications, and returns to Login.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reset',
        style: 'destructive',
        onPress: () => {
          reset();
          if (router.canDismiss()) router.dismissAll();
          router.replace('/login');
        },
      },
    ]);

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <Screen header={<Header title={onboarding ? 'Profile setup' : 'Your profile'} />}>
        <PageTitle
          title={onboarding ? 'Tell us a little about you' : 'Your profile'}
          lead={onboarding ? 'Add a few details so other students know who they’re travelling with.' : 'This is what other students see when you join or organize a trip.'}
        />

        {/* Live preview of what companions see */}
        <Card gap={10} style={{ backgroundColor: C.subtle, borderColor: 'transparent' }}>
          <T bold muted size={13} style={{ textTransform: 'uppercase', letterSpacing: 0.6 }}>
            What companions can see
          </T>
          <Row gap={14}>
            <View>
              <Avatar initials={p.name.trim()[0] ?? 'S'} size={60} />
              <View
                style={{
                  position: 'absolute',
                  right: -2,
                  bottom: -2,
                  width: 22,
                  height: 22,
                  borderRadius: 11,
                  backgroundColor: C.successText,
                  borderWidth: 3,
                  borderColor: C.subtle,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon name="check" size={10} color="#fff" strokeWidth={3.5} />
              </View>
            </View>
            <Stack gap={2} style={{ flex: 1 }}>
              <T bold size={22}>
                {p.name}
              </T>
              <T bold size={14} color={C.successText}>
                University email verified
              </T>
            </Stack>
          </Row>
          <Stack gap={0}>
            <T>
              {p.university} · {p.program} · {p.year}
            </T>
            <T>
              {p.exchange === 'yes' ? 'On exchange' : 'Not on exchange'} · {p.term}
            </T>
            {p.languages.trim() ? <T>Speaks {p.languages}</T> : null}
            {p.interests.length > 0 && <T muted>{p.interests.join(' · ')}</T>}
          </Stack>
        </Card>

        <Card>
          <T bold size={22}>
            Your university life
          </T>
          <Field label="Full name" {...bind('name')} />
          <Field label="University · Verified" value={p.university} editable={false} />
          <Field label="Program / degree" {...bind('program')} />
          <Row gap={12} align="flex-start">
            <Field label="Year of study" {...bind('year')} style={{ flex: 1 }} />
            <Field label="Enrolled term" {...bind('term')} style={{ flex: 1 }} />
          </Row>
          <Stack gap={6}>
            <T bold size={15}>
              Exchange student
            </T>
            <Segmented
              options={[
                { id: 'no', label: 'No' },
                { id: 'yes', label: 'Yes, on exchange' },
              ]}
              value={p.exchange}
              onChange={(v) => setP({ ...p, exchange: v })}
            />
          </Stack>
          <Divider />
          <T bold size={22}>
            Your travel preferences
          </T>
          <Row gap={12} align="flex-start">
            <Field label="Min budget" prefix="$" keyboardType="number-pad" {...bind('min')} style={{ flex: 1 }} />
            <Field label="Max budget" prefix="$" keyboardType="number-pad" {...bind('max')} style={{ flex: 1 }} />
          </Row>
          <Stack gap={8}>
            <T bold size={15}>
              Interests
            </T>
            <Row gap={8} wrap>
              {INTEREST_OPTIONS.map((x) => {
                const on = p.interests.includes(x);
                return <Chip key={x} label={x} selected={on} onPress={() => setP({ ...p, interests: on ? p.interests.filter((i) => i !== x) : [...p.interests, x] })} />;
              })}
            </Row>
          </Stack>
          <Field label="Languages you speak" {...bind('languages')} />
          <Button
            block
            onPress={() => {
              if (onboarding) {
                if (router.canDismiss()) router.dismissAll();
                router.replace('/home');
              } else {
                toast('Profile saved · Companions will see the update');
                router.back();
              }
            }}
          >
            {onboarding ? 'Find trips' : 'Save changes'}
          </Button>
          <T muted size={14}>
            Your choices can be changed later.
          </T>
        </Card>

        {!onboarding && (
          <Card gap={10}>
            <T bold size={18}>
              Prototype controls
            </T>
            <T muted size={15}>
              Use these between usability-test sessions.
            </T>
            <Button variant="danger" icon="refresh" onPress={resetDemo}>
              Reset demo
            </Button>
            <TextLink onPress={() => router.push('/signup')}>Walk through sign-up again</TextLink>
          </Card>
        )}
      </Screen>
    </KeyboardAvoidingView>
  );
}
