
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useAppTheme } from '@/contexts/theme-context';

type PlaceholderScreenProps = {
  title: string;
  description: string;
  sectionColor: string;
};

export function PlaceholderScreen({
  title,
  description,
  sectionColor,
}: PlaceholderScreenProps) {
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
          {title}
        </Text>

        <View
          style={[
            styles.accent,
            { backgroundColor: sectionColor },
          ]}
        />

        <Text
          style={[
            styles.description,
            { color: colors.textSecondary },
          ]}
        >
          {description}
        </Text>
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
    fontSize: 28,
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
  },
});
