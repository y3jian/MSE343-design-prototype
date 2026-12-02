import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform } from 'react-native';
import { Banner, Button, Card, Field, Header, PageTitle, Screen } from '../../components/ui';

/* ---------------- 11a Organizer · Edit trip ---------------- */
export default function EditTrip() {
  const [form, setForm] = useState({
    name: 'Laurentians cabin weekend',
    where: 'Laurentians, QC · December 5–6, 2026',
    cost: '450',
    size: '3 / 5',
    meeting: 'Roddick Gates, McGill · Fri 4:00 p.m.',
  });
  const fields: [keyof typeof form, string][] = [
    ['name', 'Trip name'],
    ['where', 'Destination and dates'],
    ['cost', 'Full group cost · CAD'],
    ['size', 'Minimum / maximum participants'],
    ['meeting', 'Meeting point'],
  ];
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <Screen header={<Header title="Edit trip" />}>
        <PageTitle title="Keep your trip up to date" lead="Update your plan and make changes clear to the whole group." />
        <Card>
          {fields.map(([k, label]) => (
            <Field
              key={k}
              label={label}
              prefix={k === 'cost' ? '$' : undefined}
              keyboardType={k === 'cost' ? 'number-pad' : 'default'}
              value={form[k]}
              onChangeText={(v) => setForm({ ...form, [k]: v })}
            />
          ))}
          <Banner tone="info" icon="info">
            Changes are shared with everyone going. If the group total goes up, it only applies once each of them accepts the new share.
          </Banner>
          <Button block onPress={() => router.dismissTo('/organizer?saved=1')}>
            Save & notify group
          </Button>
          <Button block variant="secondary" onPress={() => router.back()}>
            Discard changes
          </Button>
        </Card>
      </Screen>
    </KeyboardAvoidingView>
  );
}
