import { View, type ViewProps } from "react-native";
import { useTheme } from "react-native-paper";

type BackgroundColor =
  | "background"
  | "surface"
  | "surfaceVariant"
  | "primaryContainer"
  | "secondaryContainer"
  | "tertiaryContainer";

export type ThemedViewProps = ViewProps & {
  color?: BackgroundColor;
};

export function ThemedView({ style, color, ...props }: ThemedViewProps) {
  const theme = useTheme();
  const backgroundColor =
    (color && theme.colors[color]) || theme.colors.background;

  return <View style={[{ backgroundColor }, style]} {...props} />;
}
