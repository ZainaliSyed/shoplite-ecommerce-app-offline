import { DefaultTheme, type Theme } from '@react-navigation/native';
export const colors = {
  background: '#F2F2F7',
  surface: '#FFFFFF',
  ink: '#14213D',
  muted: '#535F73',
  primary: '#1458D6',
  accent: '#5856D6',
  border: '#DFE4EE',
};
export const theme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    background: colors.background,
    card: colors.surface,
    text: colors.ink,
    border: colors.border,
  },
};
