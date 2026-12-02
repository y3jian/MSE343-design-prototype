/** TravelBuddy design tokens — same palette as the web prototype (app/src/styles/global.css). */
export const C = {
  // Bright pastel palette (matches the Group 17 deck): pink, blue, green, peach
  pink: '#ffc4e1',
  blue: '#bde6ff',
  green: '#d4fc7a',
  peach: '#ffd6ad',
  ink: '#141414',
  muted: '#4f4f57',
  faint: '#9a9ea8',
  line: '#e2e4ea',
  lineSoft: '#eaecf1',
  surface: '#ffffff',
  subtle: '#f2f4f8',
  page: '#f7f8fb',
  successSurface: '#e8f6ef',
  successText: '#166a55',
  warnSurface: '#ffd6ad',
  warnText: '#8a3a00',
  dangerSurface: '#ffc4e1',
  dangerText: '#a3123f',
  dangerSolid: '#c50000',
  infoSurface: '#bde6ff',
  infoText: '#0a4c8a',
  accent: '#d6246e',
  accentSoft: '#ffc4e1',
  accentHover: '#b81b5c',
  disabledBg: '#e6e8ee',
  disabledText: '#6b6e78',
  scrim: 'rgba(15, 15, 25, 0.78)',
};

export const F = {
  regular: 'HankenGrotesk_400Regular',
  medium: 'HankenGrotesk_500Medium',
  bold: 'HankenGrotesk_700Bold',
  /** Headings: the serif from the Group 17 deck. Used automatically for bold text 22px and up. */
  display: 'Neuton_700Bold',
};

export const R = { sm: 8, md: 12, lg: 16, xl: 24 };

export type Tone = 'success' | 'warn' | 'danger' | 'info' | 'neutral';
export const TONES: Record<Tone, { bg: string; fg: string }> = {
  success: { bg: C.successSurface, fg: C.successText },
  warn: { bg: C.warnSurface, fg: C.warnText },
  danger: { bg: C.dangerSurface, fg: C.dangerText },
  info: { bg: C.infoSurface, fg: C.infoText },
  neutral: { bg: C.subtle, fg: '#3d3f47' },
};

export const shadow = {
  card: { shadowColor: '#14141e', shadowOpacity: 0.1, shadowRadius: 14, shadowOffset: { width: 0, height: 8 }, elevation: 3 },
  float: { shadowColor: '#14141e', shadowOpacity: 0.22, shadowRadius: 20, shadowOffset: { width: 0, height: 10 }, elevation: 8 },
};

/** "linear-gradient(135deg, #1e3a5f, #3b6b8f)" → ['#1e3a5f', '#3b6b8f'] for expo-linear-gradient. */
export const toneColors = (tone: string): [string, string] => {
  const hex = tone.match(/#[0-9a-f]{3,6}/gi) ?? [];
  return [hex[0] ?? '#2a2c3a', hex[1] ?? hex[0] ?? '#2a2c3a'];
};
