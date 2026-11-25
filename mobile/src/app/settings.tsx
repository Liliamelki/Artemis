
import { SafeAreaView } from 'react-native-safe-area-context';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  useAppTheme,
  type ThemePreference,
} from '@/contexts/theme-context';

import { SectionColors } from '@/constants/theme';

const themeOptions: {
  value: ThemePreference;
  label: string;
  description: string;
  icon: string;
}[] = [
  {
    value: 'light',
    label: 'Clair',
    description: 'Une apparence lumineuse',
    icon: '☀️',
  },
  {
    value: 'dark',
    label: 'Sombre',
    description: 'Une apparence douce pour les yeux',
    icon: '🌙',
  },
  {
    value: 'system',
    label: 'Système',
    description: 'Suit automatiquement ton appareil',
    icon: '💻',
  },
];

export default function SettingsScreen() {
  const { colors, preference, setPreference } = useAppTheme();

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
    >
      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.text }]}>
          Paramètres
        </Text>

        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Personnalise ton expérience Artemis.
        </Text>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Apparence
        </Text>

        {themeOptions.map((option) => {
          const isSelected = preference === option.value;

          return (
            <Pressable
              key={option.value}
              onPress={() => setPreference(option.value)}
              style={[
                styles.option,
                {
                  backgroundColor: isSelected
                    ? colors.backgroundSelected
                    : colors.backgroundElement,
                  borderColor: isSelected
                    ? SectionColors.home
                    : 'transparent',
                },
              ]}
            >
              <Text style={styles.icon}>{option.icon}</Text>

              <View style={styles.optionText}>
                <Text style={[styles.optionTitle, { color: colors.text }]}>
                  {option.label}
                </Text>

                <Text
                  style={[
                    styles.optionDescription,
                    { color: colors.textSecondary },
                  ]}
                >
                  {option.description}
                </Text>
              </View>

              {isSelected && (
                <Text style={[styles.check, { color: SectionColors.home }]}>
                  ✓
                </Text>
              )}
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 24,
  },
  title: {
    fontSize: 30,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    marginBottom: 36,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: '600',
    marginBottom: 16,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 2,
    marginBottom: 12,
  },
  icon: {
    fontSize: 25,
    marginRight: 16,
  },
  optionText: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  optionDescription: {
    fontSize: 13,
  },
  check: {
    fontSize: 20,
    fontWeight: '700',
  },
});
