import { View, type ViewProps } from 'react-native';
import { useTheme } from 'react-native-paper';

type BackgroundColor =
  | 'background'
  | 'surface'
  | 'surfaceVariant'
  | 'primaryContainer'
  | 'secondaryContainer'
  | 'tertiaryContainer';

export type ThemedViewProps = ViewProps & {
  color?: BackgroundColor;
  /**
   * For debugging purposes only
   */
  bgColorDebug?: string;
};

export function ThemedView({ style, color, bgColorDebug, ...props }: ThemedViewProps) {
  const theme = useTheme();
  const backgroundColor = bgColorDebug
    ? bgColorDebug
    : (color && theme.colors[color]) || theme.colors.background;

  return <View style={[{ backgroundColor }, style]} {...props} />;
}
