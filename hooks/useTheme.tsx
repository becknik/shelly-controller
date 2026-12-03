import { Material3Theme, useMaterial3Theme } from '@pchmn/expo-material3-theme';
import {
  DarkTheme as NavigationDarkTheme,
  DefaultTheme as NavigationDefaultTheme,
} from '@react-navigation/native';
import merge from 'deepmerge';
import { useMemo } from 'react';

import { useColorScheme } from 'react-native';
import { MD3DarkTheme, MD3LightTheme, adaptNavigationTheme } from 'react-native-paper';

const { LightTheme, DarkTheme } = adaptNavigationTheme({
  reactNavigationLight: NavigationDefaultTheme,
  reactNavigationDark: NavigationDarkTheme,
});

const customColors = {
  orange: {
    light: '#ffd54f',
    dark: '#ffa000',
  },
} as const;

const customColorsDark = Object.entries(customColors).reduce(
  (acc, [key, value]) => {
    acc[key as keyof typeof customColors] = value.dark;
    return acc;
  },
  {} as Record<keyof typeof customColors, string>,
);
const customColorsLight = Object.entries(customColors).reduce(
  (acc, [key, value]) => {
    acc[key as keyof typeof customColors] = value.light;
    return acc;
  },
  {} as Record<keyof typeof customColors, string>,
);

export type AppTheme = typeof LightTheme & {
  colors: typeof customColorsLight & Material3Theme['light'] & (typeof LightTheme)['colors'];
};

export const useTheme = () => {
  const colorScheme = useColorScheme();
  const { theme } = useMaterial3Theme();

  const mergedTheme = useMemo(() => {
    const CustomDarkTheme = { ...MD3DarkTheme, colors: { ...theme.dark, ...customColorsDark } };
    const CustomLightTheme = { ...MD3LightTheme, colors: { ...theme.light, ...customColorsLight } };

    const CombinedLightTheme = merge(CustomLightTheme, LightTheme);
    const CombinedDarkTheme = merge(CustomDarkTheme, DarkTheme);

    return colorScheme === 'dark' ? CombinedDarkTheme : CombinedLightTheme;
  }, [colorScheme, theme]);

  return mergedTheme;
};
