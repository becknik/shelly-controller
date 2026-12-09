import * as Haptics from 'expo-haptics';
import { ScreenProps, Tabs } from 'expo-router';
import React, { PropsWithChildren } from 'react';

import { Box } from '@/components/ui/box';
import { HStack } from '@/components/ui/hstack';
import { Pressable } from '@/components/ui/pressable';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { useTheme } from '@/hooks/useTheme';

export type BottomTabsProps = PropsWithChildren;

export function BottomTabs({ children }: BottomTabsProps) {
  const theme = useTheme();

  const validChildren = React.Children.toArray(children).filter(
    React.isValidElement,
  ) as React.ReactElement<ScreenProps<{ href: string | null }>>[];

  const excludeRoutes = validChildren
    .filter((child) => typeof child.props.options === 'object' && child.props.options?.href === null)
    .map((child) => child.props.name);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
      }}
      tabBar={({ state, descriptors, emitter, navigateToTab, insets }) => {
        const visibleRoutes = state.routes.filter((route) => !excludeRoutes.includes(route.name));

        return (
          <Box
            className="border-t border-border bg-background"
            style={{
              paddingBottom: Math.max(insets.bottom, 8),
              paddingTop: 8,
            }}
          >
            <HStack className="items-center justify-around">
              {visibleRoutes.map((route) => {
                const { options } = descriptors[route.key];
                const isFocused = state.routes[state.index]?.key === route.key;
                const color = isFocused ? theme.colors.primary : theme.colors.mutedForeground;

                const label =
                  options.tabBarLabel !== undefined
                    ? options.tabBarLabel
                    : options.title !== undefined
                      ? options.title
                      : route.name;

                const onPress = () => {
                  const event = emitter.emit({
                    type: 'tabPress',
                    target: route.key,
                    canPreventDefault: true,
                  });

                  if (!isFocused && !event.defaultPrevented) {
                    navigateToTab(route.key);
                  }
                };

                const onLongPress = () => {
                  emitter.emit({
                    type: 'tabLongPress',
                    target: route.key,
                  });
                };

                return (
                  <Pressable
                    key={route.key}
                    accessibilityRole="button"
                    accessibilityState={isFocused ? { selected: true } : {}}
                    accessibilityLabel={options.tabBarAccessibilityLabel}
                    testID={options.tabBarButtonTestID}
                    onPressIn={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }}
                    onPress={onPress}
                    onLongPress={onLongPress}
                    className="flex-1 items-center justify-center py-1"
                  >
                    <VStack space="xs" className="items-center">
                      {options.tabBarIcon
                        ? options.tabBarIcon({ focused: isFocused, color, size: 24 })
                        : null}
                      <Text
                        size="xs"
                        bold={isFocused}
                        style={{ color }}
                      >
                        {typeof label === 'string' ? label : route.name}
                      </Text>
                    </VStack>
                  </Pressable>
                );
              })}
            </HStack>
          </Box>
        );
      }}
    >
      {children}
    </Tabs>
  );
}

BottomTabs.Screen = Tabs.Screen;
