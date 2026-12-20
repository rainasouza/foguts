import { TabList, TabSlot, TabTrigger, Tabs, type TabListProps, type TabTriggerSlotProps } from 'expo-router/ui';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/icons';
import { TABS } from '@/components/tabs-config';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export default function AppTabs() {
  return (
    <Tabs style={styles.root}>
      <TabSlot style={styles.slot} />
      {/* Os TabTrigger precisam ser filhos DIRETOS do componente dentro do TabList:
          é assim que o Expo Router descobre quais abas existem. */}
      <TabList asChild>
        <BottomBar>
          {TABS.map((t) => (
            <TabTrigger key={t.name} name={t.name} href={t.href} asChild>
              <TabButton icon={t.icon}>{t.label}</TabButton>
            </TabTrigger>
          ))}
        </BottomBar>
      </TabList>
    </Tabs>
  );
}

function BottomBar({ children, style, ...props }: TabListProps) {
  const theme = useTheme();
  return (
    // O TabList aplica `flexDirection: row` por padrão; `barLayout` vem por último para sobrescrever.
    <ThemedView {...props} style={[style, styles.bar, styles.barLayout, { borderTopColor: theme.backgroundSelected }]}>
      <View style={styles.inner}>{children}</View>
    </ThemedView>
  );
}

type TabButtonProps = Omit<TabTriggerSlotProps, 'ref'> &
  Pick<ComponentProps<typeof Pressable>, 'ref'> & { icon: IconName };

function TabButton({ children, isFocused, icon, ...props }: TabButtonProps) {
  const theme = useTheme();
  const color = isFocused ? theme.primary : theme.textSecondary;

  return (
    <Pressable {...props} style={({ pressed }) => [styles.tab, pressed && styles.pressed]}>
      <View style={[styles.pill, isFocused && { backgroundColor: theme.backgroundSelected }]}>
        <Icon name={icon} color={color} size={22} />
      </View>
      <ThemedText type={isFocused ? 'smallBold' : 'small'} style={[styles.label, { color }]}>
        {children}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  slot: { flex: 1 },
  bar: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: Spacing.two,
    // espaço para a barra de gestos do iPhone quando instalado como PWA
    paddingBottom: 'max(8px, env(safe-area-inset-bottom))' as unknown as number,
  },
  barLayout: { flexDirection: 'column', alignItems: 'center' },
  inner: {
    flexDirection: 'row',
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
  },
  tab: { flex: 1, alignItems: 'center', gap: Spacing.half, minWidth: 0 },
  pressed: { opacity: 0.7 },
  pill: { paddingHorizontal: Spacing.three + 2, paddingVertical: Spacing.one, borderRadius: Radius.pill },
  label: { fontSize: 12, lineHeight: 16 },
});
