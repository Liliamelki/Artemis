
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

function TabButton({
  children,
  isFocused,
  ...props
}: TabTriggerSlotProps) {
  return (
    <Pressable
      {...props}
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
  );
}

function CustomTabList(props: TabListProps) {
  return (
    <View {...props} style={styles.tabListContainer}>
      <ThemedView style={styles.tabList}>
        {props.children}
      </ThemedView>
    </View>
  );
}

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
