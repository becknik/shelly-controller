import { Toasts } from '@backpackapp-io/react-native-toast';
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
import { Provider as PaperProvider } from 'react-native-paper';
import 'react-native-reanimated';

import { ThemedText } from '@/components/ui/ThemedText';
import { useNotificationSetup } from '@/hooks/useNotificationSetup';
import { useTheme } from '@/hooks/useTheme';

import migrations from '../db/migrations';
import './global.css';
import './i18n.ts';

const expo = SQLite.openDatabaseSync('app.db');
const db = drizzle(expo);

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const { success, error } = useMigrations(db, migrations);

  // const appState = useRef(AppState.currentState);
  //
  // useEffect(() => {
  //   const subscription = AppState.addEventListener('change', nextAppState => {
  //     if (
  //       appState.current.match(/inactive|background/) &&
  //       nextAppState === 'active'
  //     ) {
  //       console.log('App has come to the foreground!');
  //     }
  //
  //     appState.current = nextAppState;
  //     setAppStateVisible(appState.current);
  //     console.log('AppState', appState.current);
  //   });
  //
  //   return () => {
  //     subscription.remove();
  //   };
  // }, []);

  useNotificationSetup();

  const theme = useTheme();

  const queryClient = new QueryClient();

  if (error) {
    return (
      <View>
        <ThemedText>Migration error: {error.message}</ThemedText>
      </View>
    );
  }

  if (!success) {
    return (
      <View>
        <ThemedText>Migration is in progress...</ThemedText>
      </View>
    );
  }

  return (
    <PaperProvider theme={theme}>
      <QueryClientProvider client={queryClient}>
        <GestureHandlerRootView className="flex-1 items-center justify-center">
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
    </PaperProvider>
  );
}
