import {
  DarkTheme as NavigationDarkTheme,
  DefaultTheme as NavigationDefaultTheme,
  type Theme as NavigationTheme,
} from '@react-navigation/native';
import { useMemo } from 'react';
import { useColorScheme } from 'react-native';

const lightColors = {
  primary: 'rgb(23, 23, 23)',
  primaryForeground: 'rgb(250, 250, 250)',
  background: 'rgb(255, 255, 255)',
  foreground: 'rgb(10, 10, 10)',
  card: 'rgb(255, 255, 255)',
  surface: 'rgb(245, 245, 245)',
  secondary: 'rgb(245, 245, 245)',
  secondaryForeground: 'rgb(23, 23, 23)',
  muted: 'rgb(245, 245, 245)',
  mutedForeground: 'rgb(115, 115, 115)',
  accent: 'rgb(247, 247, 247)',
  accentForeground: 'rgb(52, 52, 52)',
  border: 'rgb(229, 229, 229)',
  outline: 'rgb(212, 212, 212)',
  destructive: 'rgb(231, 0, 11)',
  orange: '#ffd54f',
} as const;

const darkColors = {
  primary: 'rgb(255, 245, 245)',
  primaryForeground: 'rgb(23, 23, 23)',
  background: 'rgb(10, 10, 10)',
  foreground: 'rgb(250, 250, 250)',
  card: 'rgb(23, 23, 23)',
  surface: 'rgb(23, 23, 23)',
  secondary: 'rgb(38, 38, 38)',
  secondaryForeground: 'rgb(250, 250, 250)',
  muted: 'rgb(38, 38, 38)',
  mutedForeground: 'rgb(161, 161, 161)',
  accent: 'rgb(38, 38, 38)',
  accentForeground: 'rgb(250, 250, 250)',
  border: 'rgb(46, 46, 46)',
  outline: 'rgb(115, 115, 115)',
  destructive: 'rgb(255, 100, 103)',
  orange: '#ffa000',
} as const;

export type AppColors = {
  [K in keyof typeof lightColors]: string;
};

export type AppTheme = {
  dark: boolean;
  colors: AppColors;
  navigationTheme: NavigationTheme;
};

export const useTheme = (): AppTheme => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  return useMemo(() => {
    const colors: AppColors = isDark ? darkColors : lightColors;
    const baseNavigationTheme = isDark ? NavigationDarkTheme : NavigationDefaultTheme;

    return {
      dark: isDark,
      colors,
      navigationTheme: {
        ...baseNavigationTheme,
        colors: {
          ...baseNavigationTheme.colors,
          primary: colors.primary,
          background: colors.background,
          card: colors.card,
          text: colors.foreground,
          border: colors.border,
          notification: colors.destructive,
        },
      },
    };
  }, [isDark]);
};
