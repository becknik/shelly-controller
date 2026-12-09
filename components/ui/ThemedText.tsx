import React from 'react';
import { StyleSheet } from 'react-native';

import { Text } from '@/components/ui/text';

export type ThemedTextProps = React.ComponentProps<typeof Text> & {
  type?: 'default' | 'semiBold' | 'link';
};

export function ThemedText({ style, type = 'default', ...props }: ThemedTextProps) {
  return <Text style={[styles[type], style]} {...props} />;
}

const styles = StyleSheet.create({
  default: {},
  semiBold: {
    fontWeight: '700',
  },
  link: {
    color: '#0a7ea4',
  },
});
