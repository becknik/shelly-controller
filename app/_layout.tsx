import "./global.css";

import { useMaterial3Theme } from "@pchmn/expo-material3-theme";
import {
  DarkTheme as NavigationDarkTheme,
  DefaultTheme as NavigationDefaultTheme,
} from "@react-navigation/native";
import merge from "deepmerge";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useMemo } from "react";
import { useColorScheme } from "react-native";
import {
  adaptNavigationTheme,
  MD3DarkTheme,
  MD3LightTheme,
  Provider as PaperProvider,
} from "react-native-paper";
import "react-native-reanimated";

const { LightTheme, DarkTheme } = adaptNavigationTheme({
  reactNavigationLight: NavigationDefaultTheme,
  reactNavigationDark: NavigationDarkTheme,
});

export const unstable_settings = {
  anchor: "(tabs)",
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const { theme } = useMaterial3Theme();

  const mergedTheme = useMemo(() => {
    const CustomDarkTheme = { ...MD3DarkTheme, colors: theme.dark };
    const CustomLightTheme = { ...MD3LightTheme, colors: theme.light };

    const CombinedLightTheme = merge(LightTheme, CustomLightTheme);
    const CombinedDarkTheme = merge(DarkTheme, CustomDarkTheme);

    return colorScheme === "dark" ? CombinedDarkTheme : CombinedLightTheme;
  }, [colorScheme, theme]);

  return (
    <PaperProvider theme={mergedTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        {/* <Stack.Screen */}
        {/*   name="modal" */}
        {/*   options={{ presentation: "modal", title: "Modal" }} */}
        {/* /> */}
      </Stack>
      <StatusBar style="auto" />
    </PaperProvider>
  );
}
