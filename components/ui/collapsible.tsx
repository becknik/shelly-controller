import { PropsWithChildren, useState } from 'react';
import { StyleSheet } from 'react-native';

import { ThemedView } from '@/components/themed-view';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Pressable } from '@/components/ui/pressable';
import { useTheme } from '@/hooks/useTheme';

export function Collapsible({ children, title }: PropsWithChildren & { title: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const theme = useTheme();

  return (
    <ThemedView>
      <Pressable onPress={() => setIsOpen((value) => !value)}>
        <HStack space="xs" className="items-center">
          <IconSymbol
            name="chevron.right"
            size={18}
            weight="medium"
            color={theme.colors.primary}
            style={{ transform: [{ rotate: isOpen ? '90deg' : '0deg' }] }}
          />

          <Heading size="md">{title}</Heading>
        </HStack>
      </Pressable>
      {isOpen && <ThemedView style={styles.content}>{children}</ThemedView>}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  content: {
    marginTop: 6,
    marginLeft: 24,
  },
});
