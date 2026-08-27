export const colors = {
  ink: '#0C0E11',
  steel: '#151A20',
  plate: '#1E252E',
  line: '#2C3540',
  brass: '#D4A017',
  brassSoft: '#F0C14B',
  paper: '#F4EFE4',
  mute: '#9AA3AD',
  rust: '#C45C2A',
  green: '#3F8F6B',
  danger: '#C4473A',
  overlay: 'rgba(12, 14, 17, 0.72)',
} as const;

export const space = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radius = {
  sm: 10,
  md: 16,
  lg: 24,
  pill: 999,
} as const;

/** Extra scroll padding so tab-screen content clears the bottom nav. */
export const tabScrollPad = 112;
