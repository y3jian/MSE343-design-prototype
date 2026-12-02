import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, type StyleProp, type TextInputProps, type TextStyle, type ViewStyle, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { C, F, R, TONES, type Tone } from '../theme';
import { Icon, type IconName } from './Icon';

export const tap = () => Haptics.selectionAsync().catch(() => {});
const TAB_ROUTES = ['/home', '/discover', '/trips', '/messages', '/notifications'];
/** Push a screen; for tab destinations, unwind to the tab bar and switch tab instead of stacking a copy. */
export const go = (to: string) => {
  if (TAB_ROUTES.includes(to.split('?')[0])) {
    if (router.canDismiss()) router.dismissAll();
    router.navigate(to as never);
  } else router.push(to as never);
};

/* ---------- Text ---------- */
type TProps = {
  children?: ReactNode;
  size?: number;
  bold?: boolean;
  medium?: boolean;
  muted?: boolean;
  color?: string;
  center?: boolean;
  lh?: number;
  style?: StyleProp<TextStyle>;
  numberOfLines?: number;
  onPress?: () => void;
};
export function T({ children, size = 16, bold, medium, muted, color, center, lh = 1.4, style, numberOfLines, onPress }: TProps) {
  return (
    <Text
      onPress={onPress}
      numberOfLines={numberOfLines}
      style={[
        { fontFamily: bold ? (size >= 22 ? F.display : F.bold) : medium ? F.medium : F.regular, fontSize: size, lineHeight: Math.round(size * lh), color: color ?? (muted ? C.muted : C.ink) },
        center && { textAlign: 'center' },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

/* ---------- Layout ---------- */
export function Row({
  children,
  gap = 8,
  wrap,
  between,
  align = 'center',
  style,
}: {
  children: ReactNode;
  gap?: number;
  wrap?: boolean;
  between?: boolean;
  align?: ViewStyle['alignItems'];
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[{ flexDirection: 'row', alignItems: align, gap }, wrap && { flexWrap: 'wrap' }, between && { justifyContent: 'space-between' }, style]}>{children}</View>;
}
export function Stack({ children, gap = 8, style }: { children: ReactNode; gap?: number; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ gap }, style]}>{children}</View>;
}

/** Scrollable screen body with page padding; `bottom` leaves room for a sticky bar. */
export function Screen({
  children,
  header,
  bottom = 0,
  gap = 20,
  padded = true,
  scrollRef,
}: {
  children: ReactNode;
  header?: ReactNode;
  bottom?: number;
  gap?: number;
  padded?: boolean;
  scrollRef?: React.Ref<ScrollViewInstance>;
}) {
  return (
    <View style={{ flex: 1, backgroundColor: C.page }}>
      {header}
      <ScrollView ref={scrollRef} contentContainerStyle={[{ gap, paddingBottom: 32 + bottom }, padded && { padding: 16 }]} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </View>
  );
}

/** Stack-screen header: back chevron, title, optional right action. Sits under the status bar. */
export function Header({ title, subtitle, right, back = true, onBack }: { title?: string; subtitle?: string; right?: ReactNode; back?: boolean; onBack?: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.header, { paddingTop: insets.top + 6 }]}>
      <View style={{ width: 44 }}>
        {back && (
          <Pressable hitSlop={10} onPress={onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/home')))} style={s.headerBtn} accessibilityLabel="Back" accessibilityRole="button">
            <Icon name="chevronLeft" size={26} />
          </Pressable>
        )}
      </View>
      <View style={{ flex: 1, alignItems: 'center' }}>
        {title && (
          <T bold size={17} numberOfLines={1}>
            {title}
          </T>
        )}
        {subtitle && (
          <T muted size={12} numberOfLines={1}>
            {subtitle}
          </T>
        )}
      </View>
      <View style={{ minWidth: 44, alignItems: 'flex-end' }}>{right}</View>
    </View>
  );
}

/** Large title used at the top of tab screens. */
export function TabTitle({ eyebrow, title, lead, right }: { eyebrow?: string; title: string; lead?: string; right?: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 16, paddingBottom: 4, backgroundColor: C.page }}>
      <Row between align="flex-end">
        <Stack gap={2} style={{ flex: 1 }}>
          {eyebrow && (
            <T bold size={13} color={C.accent} style={{ letterSpacing: 0.6, textTransform: 'uppercase' }}>
              {eyebrow}
            </T>
          )}
          <T bold size={32} lh={1.15}>
            {title}
          </T>
        </Stack>
        {right}
      </Row>
      {lead && (
        <T muted size={15} style={{ marginTop: 4 }}>
          {lead}
        </T>
      )}
    </View>
  );
}

export function PageTitle({ title, lead, step }: { title: string; lead?: string; step?: [number, number] }) {
  return (
    <Stack gap={8}>
      {step && (
        <Row gap={6}>
          {Array.from({ length: step[1] }, (_, i) => (
            <View key={i} style={{ width: 28, height: 6, borderRadius: 3, backgroundColor: i < step[0] ? C.accent : C.line }} />
          ))}
          <T bold muted size={14} style={{ marginLeft: 6 }}>
            Step {step[0]} of {step[1]}
          </T>
        </Row>
      )}
      <T bold size={30} lh={1.2}>
        {title}
      </T>
      {lead && (
        <T muted size={17}>
          {lead}
        </T>
      )}
    </Stack>
  );
}

/* ---------- Button ---------- */
type Variant = 'primary' | 'secondary' | 'neutral' | 'ghost' | 'danger' | 'dangerSolid' | 'light';
const VARIANTS: Record<Variant, { bg: string; fg: string; border: string }> = {
  primary: { bg: C.ink, fg: '#fff', border: C.ink },
  secondary: { bg: C.surface, fg: C.ink, border: C.lineSoft },
  neutral: { bg: C.surface, fg: C.ink, border: C.line },
  ghost: { bg: 'transparent', fg: C.ink, border: 'transparent' },
  danger: { bg: C.surface, fg: C.dangerText, border: '#f3c7c3' },
  dangerSolid: { bg: C.dangerSolid, fg: '#fff', border: C.dangerSolid },
  light: { bg: 'rgba(255,255,255,0.94)', fg: C.ink, border: 'transparent' },
};
export function Button({
  children,
  onPress,
  to,
  variant = 'primary',
  icon,
  disabled,
  block,
  small,
  style,
}: {
  children: ReactNode;
  onPress?: () => void;
  to?: string;
  variant?: Variant;
  icon?: IconName;
  disabled?: boolean;
  block?: boolean;
  small?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const v = VARIANTS[variant];
  const bg = disabled ? C.disabledBg : v.bg;
  const fg = disabled ? C.disabledText : v.fg;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => {
        tap();
        if (onPress) onPress();
        else if (to) go(to);
      }}
      style={({ pressed }) => [
        s.btn,
        { backgroundColor: bg, borderColor: disabled ? 'transparent' : v.border, height: small ? 42 : 52, paddingHorizontal: small ? 14 : 20 },
        block && { alignSelf: 'stretch' },
        pressed && { opacity: 0.75, transform: [{ scale: 0.985 }] },
        style,
      ]}
    >
      {icon && <Icon name={icon} size={small ? 15 : 17} color={fg} />}
      {typeof children === 'string' ? (
        <T bold size={small ? 15 : 16} color={fg} numberOfLines={1}>
          {children}
        </T>
      ) : (
        children
      )}
    </Pressable>
  );
}

export function TextLink({ children, onPress, to, color = C.ink, size = 16, icon }: { children: ReactNode; onPress?: () => void; to?: string; color?: string; size?: number; icon?: IconName }) {
  return (
    <Pressable
      hitSlop={8}
      accessibilityRole="link"
      onPress={() => (onPress ? onPress() : to && go(to))}
      style={({ pressed }) => [{ flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingVertical: 4 }, pressed && { opacity: 0.6 }]}
    >
      <T bold size={size} color={color} style={{ textDecorationLine: 'underline' }}>
        {children}
      </T>
      {icon && <Icon name={icon} size={size - 1} color={color} />}
    </Pressable>
  );
}

/* ---------- Surfaces ---------- */
export function Card({ children, gap = 14, pad = 20, style }: { children: ReactNode; gap?: number; pad?: number; style?: StyleProp<ViewStyle> }) {
  return <View style={[s.card, { gap, padding: pad }, style]}>{children}</View>;
}

export function Tag({ children, tone = 'neutral', icon, style }: { children: ReactNode; tone?: Tone | 'dark' | 'light'; icon?: IconName; style?: StyleProp<ViewStyle> }) {
  const t = tone === 'dark' ? { bg: C.ink, fg: '#fff' } : tone === 'success' ? { bg: C.successText, fg: '#fff' } : tone === 'light' ? { bg: 'rgba(255,255,255,0.94)', fg: C.ink } : TONES[tone];
  return (
    <View style={[s.tag, { backgroundColor: t.bg }, style]}>
      {icon && <Icon name={icon} size={13} color={t.fg} filled={icon === 'star'} />}
      <T bold size={13} lh={1.3} color={t.fg}>
        {children}
      </T>
    </View>
  );
}

export function Banner({ children, tone = 'success', icon }: { children: ReactNode; tone?: Tone; icon?: IconName }) {
  const t = TONES[tone];
  return (
    <View style={[s.banner, { backgroundColor: t.bg }]}>
      {icon && <Icon name={icon} size={20} color={t.fg} />}
      <View style={{ flex: 1 }}>
        {typeof children === 'string' ? (
          <T bold size={15} color={t.fg}>
            {children}
          </T>
        ) : (
          children
        )}
      </View>
    </View>
  );
}

export function Divider({ style }: { style?: StyleProp<ViewStyle> }) {
  return <View style={[{ height: StyleSheet.hairlineWidth, backgroundColor: C.line, alignSelf: 'stretch' }, style]} />;
}

export function Avatar({ initials, size = 40, ring }: { initials: string; size?: number; ring?: boolean }) {
  return (
    <View
      style={[{ width: size, height: size, borderRadius: size / 2, backgroundColor: '#2c2c2c', alignItems: 'center', justifyContent: 'center' }, ring && { borderWidth: 2, borderColor: C.accent }]}
    >
      <T size={size * 0.45} color="#f5f5f5" lh={1.1}>
        {initials}
      </T>
    </View>
  );
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <Row between gap={12}>
      <T bold size={21} style={{ flex: 1 }}>
        {children}
      </T>
      {action}
    </Row>
  );
}

/* ---------- Controls ---------- */
export function Chip({ label, selected, onPress, dark, icon }: { label: string; selected?: boolean; onPress: () => void; dark?: boolean; icon?: IconName }) {
  const bg = selected ? (dark ? C.ink : C.successSurface) : C.surface;
  const fg = selected ? (dark ? '#fff' : C.successText) : C.muted;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [s.chip, { backgroundColor: bg, borderColor: selected ? 'transparent' : C.lineSoft }, pressed && { opacity: 0.7 }]}
    >
      {(icon || (selected && !dark)) && <Icon name={icon ?? 'check'} size={14} color={fg} />}
      <T bold size={15} lh={1.2} color={fg}>
        {label}
      </T>
    </Pressable>
  );
}

/** Horizontally scrolling chip row that bleeds to the screen edges. */
export function ChipScroller({ children }: { children: ReactNode }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -16 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }}>
      {children}
    </ScrollView>
  );
}

export function Segmented<K extends string>({ options, value, onChange }: { options: { id: K; label: string; count?: number }[]; value: K; onChange: (k: K) => void }) {
  return (
    <View style={s.segmented}>
      {options.map((o) => {
        const on = o.id === value;
        return (
          <Pressable
            key={o.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => {
              tap();
              onChange(o.id);
            }}
            style={[s.segment, on && { backgroundColor: C.ink }]}
          >
            <T bold size={13} color={on ? '#fff' : C.muted} numberOfLines={1}>
              {o.label}
            </T>
            {o.count !== undefined && (
              <T bold size={12} color={on ? 'rgba(255,255,255,0.75)' : C.faint}>
                {o.count}
              </T>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

export function Field({ label, hint, style, prefix, ...input }: TextInputProps & { label: string; hint?: string; prefix?: string }) {
  return (
    <View style={[{ gap: 6 }, style as StyleProp<ViewStyle>]}>
      <T bold size={15}>
        {label}
      </T>
      <View style={[s.inputWrap, input.editable === false && { backgroundColor: C.subtle }]}>
        {prefix && (
          <T size={17} style={{ marginRight: 2 }}>
            {prefix}
          </T>
        )}
        <TextInput
          placeholderTextColor={C.faint}
          {...input}
          style={[s.input, input.multiline && { minHeight: 90, textAlignVertical: 'top', paddingTop: 14 }, input.editable === false && { color: C.muted }]}
        />
      </View>
      {hint && (
        <T muted size={13}>
          {hint}
        </T>
      )}
    </View>
  );
}

export function Checkbox({ checked, onChange, children, error }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode; error?: boolean }) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      onPress={() => {
        tap();
        onChange(!checked);
      }}
      style={[s.consent, error && { borderColor: C.dangerText }]}
    >
      <View style={[s.box, checked && { backgroundColor: C.ink }]}>{checked && <Icon name="check" size={16} color="#fff" strokeWidth={3} />}</View>
      <View style={{ flex: 1 }}>{children}</View>
    </Pressable>
  );
}

export function Stepper({ value, onMinus, onPlus, minusDisabled, plusDisabled }: { value: ReactNode; onMinus: () => void; onPlus: () => void; minusDisabled?: boolean; plusDisabled?: boolean }) {
  const btn = (icon: IconName, onPress: () => void, disabled?: boolean, label?: string) => (
    <Pressable
      accessibilityLabel={label}
      disabled={disabled}
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [s.stepBtn, disabled && { opacity: 0.35 }, pressed && { backgroundColor: C.subtle }]}
    >
      <Icon name={icon} size={18} />
    </Pressable>
  );
  return (
    <View style={s.stepper}>
      {btn('minus', onMinus, minusDisabled, 'Decrease')}
      <View style={{ flex: 1, alignItems: 'center' }}>
        {typeof value === 'string' || typeof value === 'number' ? (
          <T bold size={17}>
            {value}
          </T>
        ) : (
          value
        )}
      </View>
      {btn('plus', onPlus, plusDisabled, 'Increase')}
    </View>
  );
}

/** Bulleted list (replaces <ul class="modal-list">). */
export function Bullets({ items, size = 15, color }: { items: ReactNode[]; size?: number; color?: string }) {
  return (
    <Stack gap={6}>
      {items.map((it, i) => (
        <Row key={i} gap={10} align="flex-start">
          <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: color ?? C.accent, marginTop: size * 0.6 }} />
          <View style={{ flex: 1 }}>{typeof it === 'string' ? <T size={size}>{it}</T> : it}</View>
        </Row>
      ))}
    </Stack>
  );
}

const s = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingBottom: 8, backgroundColor: C.page, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.line },
  headerBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: R.md, borderWidth: 1 },
  card: { backgroundColor: C.surface, borderRadius: R.xl, borderWidth: 1, borderColor: C.lineSoft, overflow: 'hidden' },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 100, alignSelf: 'flex-start' },
  banner: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: R.lg },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 100, borderWidth: 1 },
  segmented: { flexDirection: 'row', backgroundColor: C.surface, borderRadius: 14, padding: 4, borderWidth: 1, borderColor: C.lineSoft, gap: 2 },
  segment: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 8, borderRadius: 10, gap: 1 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, borderRadius: R.md, paddingHorizontal: 14 },
  input: { flex: 1, fontFamily: F.regular, fontSize: 17, color: C.ink, paddingVertical: 13 },
  consent: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', padding: 12, borderRadius: R.md, backgroundColor: C.subtle, borderWidth: 1, borderColor: 'transparent' },
  box: { width: 24, height: 24, borderRadius: 5, borderWidth: 1.5, borderColor: C.ink, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  stepper: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, borderRadius: R.md, overflow: 'hidden' },
  stepBtn: { width: 52, height: 50, alignItems: 'center', justifyContent: 'center' },
});
