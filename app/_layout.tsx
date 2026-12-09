import { Toasts } from '@backpackapp-io/react-native-toast';
import { ThemeProvider } from '@react-navigation/native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import React from 'react';

import { Stack } from 'expo-router';
import * as SQLite from 'expo-sqlite';
import 'expo-sqlite/localStorage/install';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import 'react-native-reanimated';

import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import { ThemedText } from '@/components/ui/ThemedText';
import { useNotificationSetup } from '@/hooks/useNotificationSetup';
import { useTheme } from '@/hooks/useTheme';

import migrations from '../db/migrations';
import './global.css';
import './i18n';

const expo = SQLite.openDatabaseSync('app.db');
const db = drizzle(expo);
const queryClient = new QueryClient();

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const { success, error } = useMigrations(db, migrations);

  useNotificationSetup();

  const theme = useTheme();

  if (error) {
    return (
      <GluestackUIProvider mode="system">
        <View>
          <ThemedText>Migration error: {error.message}</ThemedText>
        </View>
      </GluestackUIProvider>
    );
  }

  if (!success) {
    return (
      <GluestackUIProvider mode="system">
        <View>
          <ThemedText>Migration is in progress...</ThemedText>
        </View>
      </GluestackUIProvider>
    );
  }

  return (
    <GluestackUIProvider mode="system">
      <ThemeProvider value={theme.navigationTheme}>
        <QueryClientProvider client={queryClient}>
          <GestureHandlerRootView className="flex-1">
            <Stack>
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              {/* <Stack.Screen */}
              {/*   name="modal" */}
              {/*   options={{ presentation: "modal", title: "Modal" }} */}
              {/* /> */}
            </Stack>
            <StatusBar style="auto" />
            <Toasts />
          </GestureHandlerRootView>
        </QueryClientProvider>
      </ThemeProvider>
    </GluestackUIProvider>
  );
}
