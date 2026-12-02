/** TravelBuddy design tokens — same palette as the web prototype (app/src/styles/global.css). */
export const C = {
  ink: '#1c1a17',
  muted: '#5c564d',
  faint: '#a39a8c',
  line: '#e4ddd1',
  lineSoft: '#ebe4d8',
  surface: '#ffffff',
  subtle: '#f4efe7',
  page: '#f7f3ec',
  successSurface: '#e6f3ea',
  successText: '#1d6b4f',
  warnSurface: '#fbefd9',
  warnText: '#8a4f0c',
  dangerSurface: '#fbe9e5',
  dangerText: '#b42318',
  dangerSolid: '#c50000',
  infoSurface: '#e8eff6',
  infoText: '#234e75',
  accent: '#b84a1f',
  accentSoft: '#f6dfd2',
  accentHover: '#9c3c16',
  disabledBg: '#e9e2d6',
  disabledText: '#6f675c',
  scrim: 'rgba(20, 14, 8, 0.78)',
};

export const F = {
  regular: 'Karla_400Regular',
  medium: 'Karla_500Medium',
  bold: 'Karla_700Bold',
};

export const R = { sm: 8, md: 12, lg: 16, xl: 24 };

export type Tone = 'success' | 'warn' | 'danger' | 'info' | 'neutral';
export const TONES: Record<Tone, { bg: string; fg: string }> = {
  success: { bg: C.successSurface, fg: C.successText },
  warn: { bg: C.warnSurface, fg: C.warnText },
  danger: { bg: C.dangerSurface, fg: C.dangerText },
  info: { bg: C.infoSurface, fg: C.infoText },
  neutral: { bg: C.subtle, fg: '#4a443c' },
};

export const shadow = {
  card: { shadowColor: '#291e12', shadowOpacity: 0.1, shadowRadius: 14, shadowOffset: { width: 0, height: 8 }, elevation: 3 },
  float: { shadowColor: '#291e12', shadowOpacity: 0.22, shadowRadius: 20, shadowOffset: { width: 0, height: 10 }, elevation: 8 },
};

/** "linear-gradient(135deg, #1e3a5f, #3b6b8f)" → ['#1e3a5f', '#3b6b8f'] for expo-linear-gradient. */
export const toneColors = (tone: string): [string, string] => {
  const hex = tone.match(/#[0-9a-f]{3,6}/gi) ?? [];
  return [hex[0] ?? '#3b3a2a', hex[1] ?? hex[0] ?? '#3b3a2a'];
};
