import type { ReactNode } from 'react';
import type { ColorValue } from 'react-native';
import Svg, { Circle, Path, Polygon, Polyline, Rect } from 'react-native-svg';
import { C } from '../theme';

/** One stroke icon set (Lucide geometry, 24px grid, 2px round stroke) — same set as the web prototype. */
const PATHS = {
  check: <Path d="M20 6 9 17l-5-5" />,
  verified: (
    <>
      <Circle cx="12" cy="12" r="10" />
      <Path d="m8.5 12 2.5 2.5 4.5-5" />
    </>
  ),
  star: <Polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />,
  clock: (
    <>
      <Circle cx="12" cy="12" r="10" />
      <Polyline points="12 6 12 12 16 14" />
    </>
  ),
  lock: (
    <>
      <Rect x="3" y="11" width="18" height="11" rx="2" />
      <Path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </>
  ),
  pin: (
    <>
      <Path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <Circle cx="12" cy="10" r="3" />
    </>
  ),
  arrowRight: (
    <>
      <Path d="M5 12h14" />
      <Path d="m12 5 7 7-7 7" />
    </>
  ),
  arrowLeft: (
    <>
      <Path d="m12 19-7-7 7-7" />
      <Path d="M19 12H5" />
    </>
  ),
  plus: (
    <>
      <Path d="M5 12h14" />
      <Path d="M12 5v14" />
    </>
  ),
  minus: <Path d="M5 12h14" />,
  home: (
    <>
      <Path d="M3 10.5 12 3l9 7.5" />
      <Path d="M5 9v11a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9" />
    </>
  ),
  search: (
    <>
      <Circle cx="11" cy="11" r="8" />
      <Path d="m21 21-4.3-4.3" />
    </>
  ),
  compass: (
    <>
      <Circle cx="12" cy="12" r="10" />
      <Polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
    </>
  ),
  briefcase: (
    <>
      <Rect x="2" y="7" width="20" height="14" rx="2" />
      <Path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </>
  ),
  message: <Path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />,
  bell: (
    <>
      <Path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <Path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </>
  ),
  heart: <Path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />,
  bookmark: <Path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />,
  share: (
    <>
      <Circle cx="18" cy="5" r="3" />
      <Circle cx="6" cy="12" r="3" />
      <Circle cx="18" cy="19" r="3" />
      <Path d="m8.59 13.51 6.83 3.98" />
      <Path d="m15.41 6.51-6.82 3.98" />
    </>
  ),
  send: (
    <>
      <Path d="m22 2-7 20-4-9-9-4Z" />
      <Path d="M22 2 11 13" />
    </>
  ),
  chevronLeft: <Path d="m15 18-6-6 6-6" />,
  chevronRight: <Path d="m9 18 6-6-6-6" />,
  chevronDown: <Path d="m6 9 6 6 6-6" />,
  x: (
    <>
      <Path d="M18 6 6 18" />
      <Path d="m6 6 12 12" />
    </>
  ),
  route: (
    <>
      <Circle cx="6" cy="19" r="3" />
      <Path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15" />
      <Circle cx="18" cy="5" r="3" />
    </>
  ),
  wallet: (
    <>
      <Path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" />
      <Path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />
    </>
  ),
  bulb: (
    <>
      <Path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" />
      <Path d="M9 18h6" />
      <Path d="M10 22h4" />
    </>
  ),
  camera: (
    <>
      <Path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
      <Circle cx="12" cy="13" r="3" />
    </>
  ),
  users: (
    <>
      <Path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <Circle cx="9" cy="7" r="4" />
      <Path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <Path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </>
  ),
  info: (
    <>
      <Circle cx="12" cy="12" r="10" />
      <Path d="M12 16v-4" />
      <Path d="M12 8h.01" />
    </>
  ),
  eye: (
    <>
      <Path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0" />
      <Circle cx="12" cy="12" r="3" />
    </>
  ),
  user: (
    <>
      <Circle cx="12" cy="8" r="5" />
      <Path d="M20 21a8 8 0 0 0-16 0" />
    </>
  ),
  refresh: (
    <>
      <Path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
      <Path d="M21 3v5h-5" />
      <Path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
      <Path d="M8 16H3v5" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 16, color = C.ink, filled, strokeWidth = 2 }: { name: IconName; size?: number; color?: ColorValue; filled?: boolean; strokeWidth?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? color : 'none'} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      {PATHS[name]}
    </Svg>
  );
}

/** TravelBuddy mark (from app/src/assets/logo.svg). */
export function Logo({ size = 40, color = '#0F172A' }: { size?: number; color?: ColorValue }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Path
        fill={color}
        d="M31.2195 64C26.9008 64 22.8423 63.16 19.0439 61.48C15.2455 59.8 11.9415 57.52 9.13171 54.64C6.32195 51.76 4.09756 48.3733 2.45854 44.48C0.819512 40.5867 0 36.4267 0 32C0 27.5733 0.819512 23.4133 2.45854 19.52C4.09756 15.6267 6.32195 12.24 9.13171 9.36C11.9415 6.48 15.2455 4.2 19.0439 2.52C22.8423 0.84 26.9008 0 31.2195 0C38.8163 0 45.4634 2.44 51.161 7.32C56.8585 12.2 60.4098 18.32 61.8146 25.68H55.4146C54.426 21.7867 52.6439 18.3067 50.0683 15.24C47.4927 12.1733 44.3317 9.86667 40.5854 8.32V9.6C40.5854 11.36 39.974 12.8667 38.7512 14.12C37.5285 15.3733 36.0585 16 34.3415 16H28.0976V22.4C28.0976 23.3067 27.7984 24.0667 27.2 24.68C26.6016 25.2933 25.8602 25.6 24.9756 25.6H18.7317V32H24.9756V41.6H21.8537L6.86829 26.24C6.71219 27.2 6.56911 28.16 6.43902 29.12C6.30894 30.08 6.2439 31.04 6.2439 32C6.2439 38.9867 8.6374 44.9867 13.4244 50C18.2114 55.0133 24.1431 57.5467 31.2195 57.6V64ZM59.6293 62.4L49.639 52.16C48.5463 52.8 47.3756 53.3333 46.1268 53.76C44.878 54.1867 43.5512 54.4 42.1463 54.4C38.2439 54.4 34.9268 53 32.1951 50.2C29.4634 47.4 28.0976 44 28.0976 40C28.0976 36 29.4634 32.6 32.1951 29.8C34.9268 27 38.2439 25.6 42.1463 25.6C46.0488 25.6 49.3659 27 52.0976 29.8C54.8293 32.6 56.1951 36 56.1951 40C56.1951 41.44 55.987 42.8 55.5707 44.08C55.1545 45.36 54.6341 46.56 54.0098 47.68L64 57.92L59.6293 62.4ZM47.6878 45.68C49.1967 44.1333 49.9512 42.24 49.9512 40C49.9512 37.76 49.1967 35.8667 47.6878 34.32C46.1789 32.7733 44.3317 32 42.1463 32C39.961 32 38.1138 32.7733 36.6049 34.32C35.0959 35.8667 34.3415 37.76 34.3415 40C34.3415 42.24 35.0959 44.1333 36.6049 45.68C38.1138 47.2267 39.961 48 42.1463 48C44.3317 48 46.1789 47.2267 47.6878 45.68Z"
      />
    </Svg>
  );
}
