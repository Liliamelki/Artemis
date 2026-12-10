
import { forwardRef } from 'react';
import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  TabTriggerSlotProps,
  TabListProps,
} from 'expo-router/ui';

import {
  Pressable,
  View,
  StyleSheet,
  type ViewInstance,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

export default function AppTabs() {
  return (
    <Tabs>
      <TabSlot style={{ flex: 1 }} />

      <TabList asChild>
        <CustomTabList>
          <TabTrigger name="index" href="/" asChild>
            <TabButton>Accueil</TabButton>
          </TabTrigger>

          <TabTrigger name="cycle" href="/cycle" asChild>
            <TabButton>Cycle</TabButton>
          </TabTrigger>

          <TabTrigger name="sport" href="/sport" asChild>
            <TabButton>Sport</TabButton>
          </TabTrigger>

          <TabTrigger name="journal" href="/journal" asChild>
            <TabButton>Journal</TabButton>
          </TabTrigger>

          <TabTrigger name="statistics" href="/statistics" asChild>
            <TabButton>Statistiques</TabButton>
          </TabTrigger>
        </CustomTabList>
      </TabList>
    </Tabs>
  );
}

const TabButton = forwardRef<
  ViewInstance,
  Omit<TabTriggerSlotProps, 'ref'>
>(({ children, isFocused, ...props }, ref) => (
    <Pressable
      {...props}
      ref={ref}
      style={[
        styles.tabButton,
        isFocused && styles.activeTabButton,
      ]}
    >
      <ThemedText
        type="small"
        style={isFocused ? styles.activeText : styles.inactiveText}
      >
        {children}
      </ThemedText>
    </Pressable>
));

TabButton.displayName = 'TabButton';

const CustomTabList = forwardRef<
  ViewInstance,
  Omit<TabListProps, 'ref'>
>(({ children, style, ...props }, ref) => (
  <View
    {...props}
    ref={ref}
    style={[styles.tabListContainer, style]}
  >
    <ThemedView style={styles.tabList}>
      {children}
    </ThemedView>
  </View>
));

CustomTabList.displayName = 'CustomTabList';

const styles = StyleSheet.create({
  tabListContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  tabList: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    padding: 8,
    borderRadius: 18,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 12,
  },
  activeTabButton: {
    backgroundColor: '#E9E1F5',
  },
  activeText: {
    color: '#58436F',
    fontWeight: '700',
  },
  inactiveText: {
    color: '#77717F',
  },
});
