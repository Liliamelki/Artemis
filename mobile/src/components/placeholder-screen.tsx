
import { StyleSheet, Text, View } from 'react-native';

import { SectionColors } from '@/constants/theme';
import { ScreenContainer } from '@/components/layout/screen-container';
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
    <ScreenContainer centerContent>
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
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: 'center',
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
