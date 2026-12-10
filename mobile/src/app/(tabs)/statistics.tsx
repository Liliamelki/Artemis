import { useSyncExternalStore } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ScreenContainer } from '@/components/layout/screen-container';
import { SectionColors } from '@/constants/theme';
import { useAppTheme } from '@/contexts/theme-context';
import {
  countSymptomDataDays,
  getSymptomDataStatus,
} from '@/features/daily-check-in/symptom-response';
import {
  getSymptomResponseSnapshot,
  subscribeToSymptomResponses,
} from '@/features/daily-check-in/symptom-response-store';

export default function StatisticsScreen() {
  const { colors } = useAppTheme();
  const responsesByDay = useSyncExternalStore(
    subscribeToSymptomResponses,
    getSymptomResponseSnapshot,
    getSymptomResponseSnapshot
  );
  const dataDays = countSymptomDataDays(responsesByDay);
  const status = getSymptomDataStatus(dataDays);

  return (
    <ScreenContainer scrollable contentStyle={styles.content}>
      <Text accessibilityRole="header" style={[styles.title, { color: colors.text }]}>
        Mes statistiques
      </Text>

      <View
        style={[
          styles.card,
          { backgroundColor: colors.backgroundElement },
        ]}
      >
        <View
          style={[
            styles.accent,
            { backgroundColor: SectionColors.statistics },
          ]}
        />
        <Text style={[styles.cardTitle, { color: colors.text }]}>
          Données symptomatiques
        </Text>
        <Text style={[styles.count, { color: colors.text }]}>
          {dataDays} {dataDays === 1 ? 'jour' : 'jours'} de données
        </Text>
        <Text style={[styles.description, { color: colors.textSecondary }]}>
          {status === 'insufficient' &&
            'Les statistiques personnalisées ne sont pas affichées avant 5 jours de données.'}
          {status === 'limited' &&
            'Les données sont limitées selon le seuil de quantité (5 à 30 jours).'}
          {status === 'quantity-sufficient' &&
            'La quantité seule ne signale plus une insuffisance à partir de 31 jours.'}
        </Text>
      </View>

      <Text style={[styles.note, { color: colors.textSecondary }]}>
        Prototype temporaire : seules les réponses symptômes enregistrées en
        mémoire sont comptées. Le catalogue et les statistiques détaillées ne
        sont pas encore disponibles.
      </Text>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
  },
  card: {
    borderRadius: 20,
    padding: 20,
    gap: 12,
  },
  accent: {
    width: 48,
    height: 5,
    borderRadius: 10,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '600',
  },
  count: {
    fontSize: 18,
    fontWeight: '600',
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
  },
  note: {
    fontSize: 14,
    lineHeight: 21,
  },
});