import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { BackHandler, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Switch, TextInput, View, type ScrollViewInstance } from 'react-native';
import { Icon } from '../../components/Icon';
import { useToast } from '../../components/Overlays';
import { EXPERIENCES } from '../../components/SearchForm';
import { Button, Card, Chip, Field, go, Header, Row, Stack, Stepper, T, TextLink, tap } from '../../components/ui';
import { addDays, longDate, tripDays, useDerived, useStore, type TripDraft } from '../../state/store';
import { C, F, R } from '../../theme';

const STEPS = [
  { slug: 'destination', label: 'Destination', title: 'Where are we heading?', lead: 'Start with a destination and dates. You can refine the details before publishing.' },
  { slug: 'itinerary', label: 'Itinerary', title: 'Make a plan worth sharing', lead: 'Give your companions a simple outline of the day.' },
  { slug: 'costs', label: 'Costs', title: 'A clear budget, no surprises', lead: 'Add the full group estimate. Your per-person share updates with group size.' },
  { slug: 'participants', label: 'Group', title: 'Find your travel crew', lead: 'Set the group size and a deadline to confirm.' },
  { slug: 'review', label: 'Review', title: 'One last look before you go live', lead: 'Check the details your fellow students will see.' },
] as const;
type Slug = (typeof STEPS)[number]['slug'];

function useDraft() {
  const { state, set } = useStore();
  const update = (patch: Partial<TripDraft>) => set((s) => ({ draft: { ...s.draft, ...patch } }));
  return { draft: state.draft, update };
}

/** Why each step can't be left yet (null = complete). Later steps stay locked until earlier ones are valid (F33). */
function useStepIssues(): (string | null)[] {
  const { draft } = useDraft();
  const { groupTotal } = useDerived();
  const days = tripDays(draft.departure, draft.returnDate);
  return [
    !draft.title.trim() || !draft.destination.trim()
      ? 'Add a trip title and destination to continue.'
      : !draft.departure || !draft.returnDate
        ? 'Choose departure and return dates to continue.'
        : days === 0
          ? 'The return date can’t be before the departure date.'
          : !draft.experiences.length
            ? 'Pick at least one experience type so students can find your trip.'
            : null,
    draft.activities.some((a) => a.title.trim()) ? null : 'Add at least one activity to the plan.',
    groupTotal > 0 ? null : 'Enter at least one cost so everyone can see their share.',
    draft.deadline.trim() ? null : 'Set a confirmation deadline so you know who is coming before you book.',
    null,
  ];
}

/* ---------------- 10 Create a trip (one screen, five steps) ---------------- */
export default function CreateTrip() {
  const { step: param } = useLocalSearchParams<{ step: string }>();
  const startIdx = Math.max(
    0,
    STEPS.findIndex((s) => s.slug === param),
  );
  const [idx, setIdx] = useState(startIdx);
  const scroll = useRef<ScrollViewInstance>(null);
  const issues = useStepIssues();
  const firstBlocked = issues.findIndex((x) => x);
  const step = STEPS[idx];

  const goStep = (i: number) => {
    setIdx(i);
    scroll.current?.scrollTo({ y: 0, animated: false });
  };
  const back = () => (idx > 0 ? goStep(idx - 1) : router.back());

  // Android back button walks back through the steps first.
  const backRef = useRef(back);
  backRef.current = back;
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      backRef.current();
      return true;
    });
    return () => sub.remove();
  }, []);

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: C.page }}>
      <Header
        title="Create a trip"
        subtitle={`Step ${idx + 1} of 5 · ${step.label}`}
        onBack={back}
        right={
          <TextLink size={14} onPress={() => go('/trips?tab=organizing')}>
            Save & exit
          </TextLink>
        }
      />
      <ScrollView ref={scroll} contentContainerStyle={{ padding: 16, gap: 18, paddingBottom: 48 }} keyboardShouldPersistTaps="handled">
        {/* Step pills: done steps get a check; later steps stay locked until earlier ones are valid */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -16 }} contentContainerStyle={{ gap: 6, paddingHorizontal: 16 }}>
          {STEPS.map((s, i) => {
            const locked = firstBlocked !== -1 && i > firstBlocked;
            const done = i < idx && !issues[i];
            const active = i === idx;
            return (
              <Pressable
                key={s.slug}
                disabled={locked}
                onPress={() => {
                  tap();
                  goStep(i);
                }}
                style={[s_.pill, active && { backgroundColor: C.ink, borderColor: C.ink }, done && { backgroundColor: C.successSurface, borderColor: 'transparent' }, locked && { opacity: 0.45 }]}
                accessibilityState={{ selected: active, disabled: locked }}
              >
                {done ? (
                  <Icon name="check" size={14} color={C.successText} />
                ) : (
                  <T bold size={13} color={active ? '#fff' : C.muted}>
                    {i + 1}
                  </T>
                )}
                <T bold size={13} color={active ? '#fff' : done ? C.successText : C.muted}>
                  {s.label}
                </T>
              </Pressable>
            );
          })}
        </ScrollView>

        <Stack gap={6}>
          <T bold size={28} lh={1.2}>
            {step.title}
          </T>
          <T muted size={16}>
            {step.lead}
          </T>
        </Stack>

        {step.slug === 'destination' && <StepDestination />}
        {step.slug === 'itinerary' && <StepItinerary />}
        {step.slug === 'costs' && <StepCosts />}
        {step.slug === 'participants' && <StepParticipants />}
        {step.slug === 'review' && <StepReview onEdit={goStep} />}

        <StepActions idx={idx} blocked={issues[idx] ?? undefined} onBack={idx > 0 ? () => goStep(idx - 1) : undefined} onNext={() => goStep(idx + 1)} />
        <DraftPreview />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function StepActions({ idx, blocked, onBack, onNext }: { idx: number; blocked?: string; onBack?: () => void; onNext: () => void }) {
  const { state, set, notify } = useStore();
  const toast = useToast();
  const isReview = STEPS[idx].slug === 'review';
  const publish = () => {
    if (state.published) toast('Changes saved · Interested students will see the update');
    else notify('published');
    set({ published: true, filter: 'all' });
    go('/trips?tab=organizing');
  };
  return (
    <Stack gap={8}>
      {isReview && (
        <T muted size={14}>
          By publishing, you agree to keep estimates up to date and notify confirmed travelers of any changes.
        </T>
      )}
      <Row gap={10}>
        {onBack && (
          <Button variant="secondary" icon="arrowLeft" onPress={onBack}>
            Back
          </Button>
        )}
        <Button disabled={!!blocked} onPress={isReview ? publish : onNext} style={{ flex: 1 }}>
          {isReview ? (state.published ? 'Save changes' : 'Publish trip') : 'Continue'}
        </Button>
      </Row>
      {blocked && (
        <T size={14} color={C.dangerText}>
          {blocked}
        </T>
      )}
    </Stack>
  );
}

/** The live summary that sits beside the form on the web version. */
function DraftPreview() {
  const { draft } = useDraft();
  const days = tripDays(draft.departure, draft.returnDate);
  const named = draft.activities.filter((a) => a.title.trim());
  return (
    <View style={s_.preview}>
      <T bold muted size={12} style={{ letterSpacing: 0.6 }}>
        DRAFT · ONLY YOU CAN SEE THIS
      </T>
      <T bold size={20}>
        {draft.title.trim() || `Your ${draft.destination.split(',')[0] || 'new'} trip`}
      </T>
      <T muted>
        {longDate(draft.departure) || 'Pick a date'}
        {days > 1 ? ` – ${longDate(draft.returnDate)} · ${days} days` : days === 1 ? ' · Day trip' : ''}
      </T>
      {named.length > 0 && (
        <T size={15}>
          {named[0].time} · {named[0].title}
          {named.length > 1 ? `\n${named[named.length - 1].time} · ${named[named.length - 1].title}` : ''}
        </T>
      )}
      <T bold size={15}>
        {[...draft.experiences, `${draft.min}–${draft.max} people`].join(' · ')}
      </T>
    </View>
  );
}

/* ---------------- 10a Destination ---------------- */
function DateStepper({ label, value, min, onChange }: { label: string; value: string; min: string; onChange: (v: string) => void }) {
  return (
    <Stack gap={6}>
      <T bold size={15}>
        {label}
      </T>
      <Stepper value={longDate(value)} minusDisabled={value <= min} onMinus={() => onChange(addDays(value, -1))} onPlus={() => onChange(addDays(value, 1))} />
    </Stack>
  );
}

function StepDestination() {
  const { draft, update } = useDraft();
  return (
    <Card>
      <Field label="Trip title" value={draft.title} onChangeText={(v) => update({ title: v })} />
      <Field label="Destination" value={draft.destination} onChangeText={(v) => update({ destination: v })} />
      <DateStepper label="Departure" value={draft.departure} min="2026-12-01" onChange={(v) => update({ departure: v, returnDate: draft.returnDate < v ? v : draft.returnDate })} />
      <DateStepper label="Return" value={draft.returnDate} min={draft.departure} onChange={(v) => update({ returnDate: v })} />
      <Stack gap={8}>
        <T bold size={15}>
          Experience type
        </T>
        <Row gap={8} wrap>
          {EXPERIENCES.map((x) => {
            const on = draft.experiences.includes(x);
            return <Chip key={x} label={x} selected={on} onPress={() => update({ experiences: on ? draft.experiences.filter((e) => e !== x) : [...draft.experiences, x] })} />;
          })}
        </Row>
      </Stack>
      <Field label="Meeting point" value={draft.meetingPoint} onChangeText={(v) => update({ meetingPoint: v })} />
    </Card>
  );
}

/* ---------------- 10b Itinerary ---------------- */
function StepItinerary() {
  const { draft, update } = useDraft();
  const setActivity = (i: number, patch: Partial<TripDraft['activities'][number]>) => update({ activities: draft.activities.map((a, j) => (j === i ? { ...a, ...patch } : a)) });

  return (
    <Card gap={12}>
      {draft.activities.map((a, i) => (
        <View key={i} style={s_.itin}>
          <TextInput style={s_.itinTime} accessibilityLabel="Time" value={a.time} placeholder="00:00" placeholderTextColor={C.faint} onChangeText={(v) => setActivity(i, { time: v })} />
          <Stack gap={2} style={{ flex: 1 }}>
            <TextInput style={s_.itinTitle} accessibilityLabel="Activity" value={a.title} placeholder="Activity" placeholderTextColor={C.faint} onChangeText={(v) => setActivity(i, { title: v })} />
            <TextInput style={s_.itinNote} accessibilityLabel="Details" value={a.note} placeholder="Details" placeholderTextColor={C.faint} onChangeText={(v) => setActivity(i, { note: v })} />
          </Stack>
          {draft.activities.length > 1 && (
            <Pressable hitSlop={8} onPress={() => update({ activities: draft.activities.filter((_, j) => j !== i) })} accessibilityLabel={`Remove ${a.title || 'activity'}`} style={{ padding: 4 }}>
              <Icon name="x" size={18} color={C.muted} />
            </Pressable>
          )}
        </View>
      ))}
      <TextLink icon="plus" onPress={() => update({ activities: [...draft.activities, { time: '', title: '', note: '' }] })}>
        Add an activity
      </TextLink>
      <T muted size={14}>
        Keep it flexible — final pickup details can be pinned in your trip chat.
      </T>
    </Card>
  );
}

/* ---------------- 10c Costs ---------------- */
function StepCosts() {
  const { draft, update } = useDraft();
  const { set } = useStore();
  const { groupTotal, travelers, shareAt } = useDerived();
  const money = (label: string, key: 'transport' | 'food' | 'activityCost') => (
    <Field label={label} prefix="$" keyboardType="number-pad" value={String(draft[key])} onChangeText={(v) => update({ [key]: Math.max(0, Number(v.replace(/\D/g, '')) || 0) })} style={{ flex: 1 }} />
  );

  return (
    <>
      <Card>
        <Row gap={10} align="flex-start">
          {money('Transport', 'transport')}
          {money('Food', 'food')}
        </Row>
        {money('Activities', 'activityCost')}
        <View style={s_.total}>
          <T bold size={30}>
            CAD ${groupTotal} total
          </T>
          <T muted size={15}>
            ${draft.transport} transport + ${draft.food} food + ${draft.activityCost} activities
          </T>
        </View>
        <Stack gap={6}>
          <T bold size={15}>
            Estimated participants · includes you
          </T>
          <Stepper
            value={`${travelers} travelers`}
            minusDisabled={travelers <= draft.min}
            plusDisabled={travelers >= draft.max}
            onMinus={() => set({ travelers: Math.max(draft.min, travelers - 1) })}
            onPlus={() => set({ travelers: Math.min(draft.max, travelers + 1) })}
          />
        </Stack>
        <T bold size={20}>
          = CAD ${shareAt(travelers)} / person
        </T>
        <T muted size={14}>
          Group total ÷ estimated participants. Costs may change as the confirmed group changes. No payment is collected here.
        </T>
      </Card>
      <Card gap={6}>
        <T bold size={18}>
          A transparent split
        </T>
        {Array.from({ length: draft.max - draft.min + 1 }, (_, i) => draft.min + i).map((n) => (
          <Row key={n} between>
            <T>{n} participants</T>
            <T bold>${shareAt(n)} each</T>
          </Row>
        ))}
        <T muted size={14}>
          Only confirmed participants count toward the split.
        </T>
      </Card>
    </>
  );
}

/* ---------------- 10d Participants ---------------- */
function StepParticipants() {
  const { draft, update } = useDraft();
  const { groupTotal, shareAt } = useDerived();
  return (
    <>
      <Card>
        <Stack gap={6}>
          <T bold size={15}>
            Minimum participants
          </T>
          <Stepper
            value={draft.min}
            minusDisabled={draft.min <= 2}
            plusDisabled={draft.min >= draft.max}
            onMinus={() => update({ min: draft.min - 1 })}
            onPlus={() => update({ min: draft.min + 1 })}
          />
        </Stack>
        <Stack gap={6}>
          <T bold size={15}>
            Maximum participants
          </T>
          <Stepper
            value={draft.max}
            minusDisabled={draft.max <= draft.min}
            plusDisabled={draft.max >= 12}
            onMinus={() => update({ max: draft.max - 1 })}
            onPlus={() => update({ max: draft.max + 1 })}
          />
        </Stack>
        <T muted size={14}>
          The organizer is included in both limits.
        </T>
        <Field label="Confirmation deadline" value={draft.deadline} onChangeText={(v) => update({ deadline: v })} />
        <Row between style={s_.switchRow}>
          <Stack gap={2} style={{ flex: 1 }}>
            <T bold>Enable waitlist</T>
            <T muted size={13}>
              When the trip is full, students can queue for a place.
            </T>
          </Stack>
          <Switch value={draft.waitlist} onValueChange={(v) => update({ waitlist: v })} trackColor={{ true: C.ink, false: C.line }} />
        </Row>
      </Card>
      <Card gap={4}>
        <T bold size={18}>
          Estimated share
        </T>
        <T bold size={26}>
          CAD ${shareAt(draft.max)}–${shareAt(draft.min)} / person
        </T>
        <T muted size={15}>
          Based on {draft.min}–{draft.max} confirmed participants and CAD ${groupTotal} total.
        </T>
      </Card>
    </>
  );
}

/* ---------------- 10e Review ---------------- */
function ReviewBlock({ title, onEdit, children }: { title: string; onEdit: () => void; children: ReactNode }) {
  return (
    <Stack gap={4} style={{ paddingVertical: 12, borderTopWidth: 1, borderTopColor: C.lineSoft }}>
      <Row between>
        <T bold size={17}>
          {title}
        </T>
        <TextLink size={14} onPress={onEdit}>
          Edit
        </TextLink>
      </Row>
      {children}
    </Stack>
  );
}

function StepReview({ onEdit }: { onEdit: (i: number) => void }) {
  const { draft } = useDraft();
  const { groupTotal, perPersonDisplay } = useDerived();
  const city = draft.destination.split(',').slice(0, 2).join(',').replace('Ontario', 'ON');
  const named = draft.activities.filter((a) => a.title.trim());
  return (
    <Card gap={0}>
      <T bold size={22} style={{ paddingBottom: 8 }}>
        {draft.title}
      </T>
      <ReviewBlock title="Destination & dates" onEdit={() => onEdit(0)}>
        <T>
          {city} · {longDate(draft.departure)}
        </T>
      </ReviewBlock>
      <ReviewBlock title="Your day together" onEdit={() => onEdit(1)}>
        <T muted>{named.map((a) => a.title).join(' → ')}</T>
      </ReviewBlock>
      <ReviewBlock title="Full group estimate" onEdit={() => onEdit(2)}>
        <T>
          CAD ${groupTotal} total · Transport ${draft.transport} · Food ${draft.food} · Activities ${draft.activityCost}
        </T>
        <T bold size={19}>
          {perPersonDisplay}
        </T>
      </ReviewBlock>
      <ReviewBlock title="Group & confirmation" onEdit={() => onEdit(3)}>
        <T>
          Minimum {draft.min} · Maximum {draft.max}, including you
        </T>
        <T>
          Confirm by {draft.deadline.split(' ·')[0].replace(', 2026', '')} · {draft.waitlist ? 'Waitlist enabled' : 'No waitlist'}
        </T>
      </ReviewBlock>
      <View style={{ paddingTop: 12, borderTopWidth: 1, borderTopColor: C.lineSoft, gap: 2 }}>
        <T bold>Ready for your campus community</T>
        <T muted size={14}>
          Visible to verified university students. Your trip chat opens once companions confirm.
        </T>
      </View>
    </Card>
  );
}

const s_ = StyleSheet.create({
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 100, borderWidth: 1, borderColor: C.line, backgroundColor: C.surface },
  preview: { backgroundColor: C.subtle, borderRadius: R.xl, padding: 18, gap: 6 },
  itin: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, padding: 10, borderRadius: R.md, backgroundColor: C.subtle },
  itinTime: { width: 62, fontFamily: F.bold, fontSize: 15, color: C.ink, paddingVertical: 6, paddingHorizontal: 8, backgroundColor: C.surface, borderRadius: 8 },
  itinTitle: { fontFamily: F.bold, fontSize: 16, color: C.ink, paddingVertical: 4 },
  itinNote: { fontFamily: F.regular, fontSize: 14, color: C.muted, paddingVertical: 2 },
  total: { backgroundColor: C.subtle, borderRadius: R.lg, padding: 16, gap: 4 },
  switchRow: { gap: 12, padding: 12, borderRadius: R.md, backgroundColor: C.subtle },
});
