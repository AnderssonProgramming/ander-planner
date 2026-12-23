import type { Theme } from '../hooks/useTheme';

export interface ScenePalette {
  accent: string;
  accentSoft: string;
  week: string;
  idle: string;
  idleOut: string;
  star: string;
  deep: string;
  glass: string;
}

export const PALETTES: Record<Theme, ScenePalette> = {
  dark: {
    accent: '#ff5a1f',
    accentSoft: '#ffb38a',
    week: '#3d7bff',
    idle: '#24242c',
    idleOut: '#141419',
    star: '#f4f1ec',
    deep: '#7c1d06',
    glass: '#0d0d14',
  },
  light: {
    accent: '#f05312',
    accentSoft: '#ff9e73',
    week: '#3d7bff',
    idle: '#ddd8cf',
    idleOut: '#ece8e1',
    star: '#5d5a54',
    deep: '#c2410c',
    glass: '#ffffff',
  },
};
