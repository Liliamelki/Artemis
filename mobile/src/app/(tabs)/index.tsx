
import { Link } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useAppTheme } from '@/contexts/theme-context';
import { SectionColors } from '@/constants/theme';

export default function HomeScreen() {
  const { colors } = useAppTheme();

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
    >
      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.text }]}>
          Artemis
        </Text>

        <View
          style={[
            styles.accent,
            { backgroundColor: SectionColors.home },
          ]}
        />

        <Text style={[styles.description, { color: colors.textSecondary }]}>
          Ton espace personnel pour suivre ton cycle, ton sport et ton bien-être.
        </Text>

        <Link href="/settings" asChild>
          <Pressable
            style={StyleSheet.flatten([
              styles.settingsButton,
              { backgroundColor: colors.backgroundSelected },
            ])}
          >
            <Text style={[styles.settingsText, { color: colors.text }]}>
              ⚙ Paramètres
            </Text>
          </Pressable>
        </Link>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  title: {
    fontSize: 36,
    fontWeight: '700',
    marginBottom: 12,
  },
  accent: {
    width: 48,
    height: 5,
    borderRadius: 10,
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 28,
  },
  settingsButton: {
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 14,
  },
  settingsText: {
    fontSize: 15,
    fontWeight: '600',
  },
});
