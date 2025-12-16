import { CommonActions } from "@react-navigation/core";
import { ScreenProps, Tabs } from "expo-router";
import React, { PropsWithChildren } from "react";
import {
  BottomNavigation,
  BottomNavigationProps,
  useTheme,
} from "react-native-paper";
import { HapticTab } from "./HapticTab";

export type MaterialBottomTabsProps = PropsWithChildren<
  Omit<
    BottomNavigationProps<any>,
    | "navigationState"
    | "safeAreaInsets"
    | "onTabPress"
    | "renderIcon"
    | "getLabelText"
    | "onIndexChange"
    | "renderScene"
  >
>;

// Source: https://github.com/callstack/react-native-paper/issues/4496#issuecomment-2800179575
export function MaterialBottomTabs({
  children,
  ...props
}: MaterialBottomTabsProps) {
  const theme = useTheme();

  // Building list of routes that need to be excluded
  const validChildren = React.Children.toArray(children).filter(
    React.isValidElement,
  ) as React.ReactElement<ScreenProps<{ href: string | null }>>[];

  const excludeRoutes = validChildren
    .filter((child) => typeof child.props.options === 'object' && child.props.options?.href === null)
    .map((child) => child.props.name);

  const updateState = (state: any) => {
    const filteredRoutes = state.routes.filter(
      (route: any) => !excludeRoutes.includes(route.name),
    );

    // Recalculate the active index. If the active route was filtered, default to the first route.
    const currentActiveRoute = state.routes[state.index];
    let updatedIndex = filteredRoutes.findIndex(
      (route: any) => route.key === currentActiveRoute?.key,
    );
    if (updatedIndex === -1) {
      updatedIndex = 0;
    }

    return {
      ...state,
      routes: filteredRoutes,
      index: updatedIndex,
    };
  };

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarButton: HapticTab,
      }}
      tabBar={({ navigation, state, descriptors, insets }) => {
        //Updating the navigationState with the updated state
        const modifiedState = updateState(state);

        return (
          <BottomNavigation.Bar
            {...props}
            navigationState={modifiedState}
            safeAreaInsets={insets}
            style={{
              backgroundColor: theme.colors.background,
            }}
            onTabPress={({ route, preventDefault, defaultPrevented }) => {
              const event = navigation.emit({
                type: "tabPress",
                target: route.key,
                canPreventDefault: true,
              });

              if (event.defaultPrevented) {
                preventDefault();
              } else {
                navigation.dispatch({
                  ...CommonActions.navigate(route.name, route.params),
                  target: state.key,
                });
              }
            }}
            renderIcon={({ route, focused, color }) => {
              const { options } = descriptors[route.key];

              if (options.tabBarIcon) {
                return options.tabBarIcon({ focused, color, size: 24 });
              }

              return null;
            }}
            getLabelText={({ route }) => {
              const { options } = descriptors[route.key];
              const label =
                options.tabBarLabel !== undefined
                  ? options.tabBarLabel
                  : options.title !== undefined
                    ? options.title
                    : "title" in route
                      ? route.title
                      : route.name;

              return String(label);
            }}
          />
        );
      }}
    >
      {children}
    </Tabs>
  );
}

MaterialBottomTabs.Screen = Tabs.Screen;
