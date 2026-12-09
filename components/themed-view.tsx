import React from 'react';
import { type ViewProps } from 'react-native';

import { Box } from '@/components/ui/box';
import { useTheme } from '@/hooks/useTheme';

type BackgroundColor = 'background' | 'surface' | 'card' | 'secondary' | 'muted' | 'accent';

export type ThemedViewProps = ViewProps & {
  color?: BackgroundColor;
  className?: string;
  /**
   * For debugging purposes only
   */
  bgColorDebug?: string;
};

export function ThemedView({ style, color, bgColorDebug, className, ...props }: ThemedViewProps) {
  const theme = useTheme();
  const backgroundColor = bgColorDebug
    ? bgColorDebug
    : (color && theme.colors[color]) || theme.colors.background;

  return <Box className={className} style={[{ backgroundColor }, style]} {...props} />;
}
