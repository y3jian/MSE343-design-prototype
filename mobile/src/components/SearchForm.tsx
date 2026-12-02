import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { ME, TRIPS } from '../data/trips';
import { shortDate } from '../state/store';
import { Icon } from './Icon';
import { Button, Chip, ChipScroller, Field, Row, Stack, T, tap } from './ui';

export const DURATIONS = ['Day trip', 'Weekend', '1 week+'] as const;
export const EXPERIENCES = ['Culture', 'Outdoors', 'Food', 'Adventure', 'Nature'] as const;
/** Dates that have trips, so the date filter never dead-ends (replaces the web date input). */
const TRIP_DATES = [...new Set(TRIPS.map((t) => t.date))].sort();

/** Shared search criteria (Home + Search results) so the user's choices persist between screens (M2 #2, M3 §2.4). */
export interface SearchCriteria {
  q: string;
  date: string;
  budget: number;
  duration: string;
  exp: string;
}
export const DEFAULT_CRITERIA: SearchCriteria = { q: '', date: '', budget: ME.budgetMax, duration: '', exp: '' };

export function criteriaToQuery(c: SearchCriteria) {
  const p: string[] = [];
  const add = (k: string, v: string) => p.push(`${k}=${encodeURIComponent(v)}`);
  if (c.q.trim()) add('q', c.q.trim());
  if (c.date) add('date', c.date);
  add('budget', String(c.budget));
  if (c.duration) add('duration', c.duration);
  if (c.exp) add('exp', c.exp);
  return p.join('&');
}

function Label({ children }: { children: string }) {
  return (
    <T bold muted size={13} style={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>
      {children}
    </T>
  );
}

export function SearchForm({ initial, onSubmit, collapsible }: { initial: SearchCriteria; onSubmit: (c: SearchCriteria) => void; collapsible?: boolean }) {
  const [c, setC] = useState(initial);
  const [more, setMore] = useState(!collapsible);
  const extras = [c.date, c.duration, c.exp].filter(Boolean).length;

  return (
    <Stack gap={14}>
      <Field label="Where to?" placeholder="Anywhere near Montreal" value={c.q} onChangeText={(q) => setC({ ...c, q })} returnKeyType="search" onSubmitEditing={() => onSubmit(c)} />
      <Field
        label="Max budget · CAD"
        prefix="$"
        keyboardType="number-pad"
        value={String(c.budget)}
        onChangeText={(v) => setC({ ...c, budget: Math.min(2000, Number(v.replace(/\D/g, '')) || 0) })}
        hint={collapsible ? `Prefilled from your profile ($${ME.budgetMax}). Shares include transport, food and activities.` : undefined}
      />
      {collapsible && (
        <Pressable
          onPress={() => {
            tap();
            setMore((m) => !m);
          }}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingVertical: 2 }}
          accessibilityRole="button"
          accessibilityState={{ expanded: more }}
        >
          <T bold>{more ? 'Fewer filters' : `Date, length & experience${extras ? ` · ${extras} set` : ''}`}</T>
          <View style={{ transform: [{ rotate: more ? '180deg' : '0deg' }] }}>
            <Icon name="chevronDown" size={18} />
          </View>
        </Pressable>
      )}
      {more && (
        <>
          <Stack gap={8}>
            <Label>Date</Label>
            <ChipScroller>
              <Chip dark label="Any date" selected={!c.date} onPress={() => setC({ ...c, date: '' })} />
              {TRIP_DATES.map((d) => (
                <Chip key={d} dark label={shortDate(d)} selected={c.date === d} onPress={() => setC({ ...c, date: d })} />
              ))}
            </ChipScroller>
          </Stack>
          <Stack gap={8}>
            <Label>Duration</Label>
            <ChipScroller>
              <Chip dark label="Any length" selected={!c.duration} onPress={() => setC({ ...c, duration: '' })} />
              {DURATIONS.map((d) => (
                <Chip key={d} dark label={d} selected={c.duration === d} onPress={() => setC({ ...c, duration: d })} />
              ))}
            </ChipScroller>
          </Stack>
          <Stack gap={8}>
            <Label>Experience</Label>
            <ChipScroller>
              <Chip dark label="Any" selected={!c.exp} onPress={() => setC({ ...c, exp: '' })} />
              {EXPERIENCES.map((x) => (
                <Chip key={x} dark label={x} selected={c.exp === x} onPress={() => setC({ ...c, exp: x })} />
              ))}
            </ChipScroller>
          </Stack>
        </>
      )}
      <Button block icon="search" onPress={() => onSubmit(c)}>
        Find trips
      </Button>
    </Stack>
  );
}

export const searchHref = (c: SearchCriteria) => `/search?${criteriaToQuery(c)}`;
