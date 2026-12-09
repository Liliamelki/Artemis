
import { Link } from 'expo-router';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useResponsive } from '@/hooks/use-responsive';
import { useAppTheme } from '@/contexts/theme-context';
import { ScreenContainer } from '@/components/layout/screen-container';

export default function HomeScreen() {
  const { colors } = useAppTheme();
  const responsive = useResponsive();

  return (
    <ScreenContainer
      scrollable
      contentStyle={{
        paddingTop: responsive.isShort ? 12 : 18,
        paddingBottom: 40,
        gap: responsive.sectionGap,
      }}
    >

        {/* En-tête */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.brand, { color: colors.text }]}>
              Artemis
            </Text>
            <Text
              style={[
                styles.subtitle,
                { color: colors.textSecondary },
              ]}
            >
              Ton espace personnel
            </Text>
          </View>

          <Link href="/settings" asChild>
            <Pressable
              style={StyleSheet.flatten([
                styles.settingsButton,
                { backgroundColor: colors.backgroundSelected },
              ])}
            >
              <Text style={{ color: colors.text }}>
                Paramètres
              </Text>
            </Pressable>
          </Link>
        </View>

        {/* Cercle du cycle */}
        <View style={styles.cycleSection}>
          <View
            style={[
              styles.cycleCircle,
              {
                maxWidth: responsive.isShort
                  ? 270
                  : responsive.cycleCircleMaxSize,
              },
            ]}
          >
            <View style={styles.innerRing}>
              <View style={styles.cycleCenter}>
                <Text style={styles.bilanTitle}>Bilan</Text>
                <Link href="/check-in" asChild>
                  <Pressable
                    accessibilityLabel="Ouvrir le bilan quotidien"
                    accessibilityRole="button"
                    style={styles.plusButton}
                  >
                    <Text style={styles.plusText}>+</Text>
                  </Pressable>
                </Link>
              </View>
            </View>
          </View>

          <Text
            style={[
              styles.helperText,
              { color: colors.textSecondary },
            ]}
          >
            Ton calendrier de cycle apparaîtra ici
          </Text>
        </View>

        {/* Raccourcis Sport et Journal */}
        <View style={styles.actionsSection}>
          <Link href="/journal" asChild>
            <Pressable
              style={StyleSheet.flatten([
                styles.actionButton,
                styles.journalButton,
              ])}
            >
              <Text style={styles.actionTitle}>Journal</Text>
              <Text style={styles.actionDescription}>
                Écrire une entrée
              </Text>
            </Pressable>
          </Link>

          <Link href="/sport" asChild>
            <Pressable
              style={StyleSheet.flatten([
                styles.actionButton,
                styles.sportButton,
              ])}
            >
              <Text style={styles.actionTitle}>Sport</Text>
              <Text style={styles.actionDescription}>
                Enregistrer une séance
              </Text>
            </Pressable>
          </Link>
        </View>

        {/* Contenu quotidien */}
        <View style={styles.discoverySection}>
          <View style={styles.discoveryLine} />

          <View
            style={[
              styles.quoteContainer,
              { backgroundColor: colors.backgroundSelected },
            ]}
          >
            <Text
              style={[
                styles.discoveryLabel,
                { color: colors.textSecondary },
              ]}
            >
              LE SAVIEZ-VOUS ?
            </Text>

            <Text
              style={[
                styles.quoteText,
                { color: colors.text },
              ]}
            >
              Chaque cycle est unique. Apprendre à connaître
              le sien, c'est aussi apprendre à connaître son corps.
            </Text>

            <Link href="/explore" asChild>
              <Pressable style={styles.readButton}>
                <Text style={styles.readButtonText}>
                  Découvrir
                </Text>
              </Pressable>
            </Link>
          </View>

          <Link href="/explore" asChild>
            <Pressable style={styles.libraryButton}>
              <Text
                style={[
                  styles.libraryText,
                  { color: colors.text },
                ]}
              >
                Explorer la bibliothèque →
              </Text>
            </Pressable>
          </Link>
        </View>
      </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brand: {
    fontSize: 28,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 13,
    marginTop: 3,
  },
  settingsButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  cycleSection: {
    alignItems: 'center',
    gap: 14,
  },
  cycleCircle: {
    width: '100%',
    maxWidth: 310,
    aspectRatio: 1,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: '#C78BA8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerRing: {
    width: '82%',
    height: '82%',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#A96F8D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cycleCenter: {
    width: '78%',
    height: '78%',
    borderRadius: 999,
    backgroundColor: '#321522',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  bilanTitle: {
    color: '#F5DCE7',
    fontSize: 23,
    fontWeight: '600',
  },
  plusButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: '#E3A9C2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  plusText: {
    color: '#F5DCE7',
    fontSize: 26,
    fontWeight: '300',
    lineHeight: 30,
  },
  helperText: {
    fontSize: 12,
    textAlign: 'center',
  },
  actionsSection: {
    flexDirection: 'row',
    gap: 14,
  },
  actionButton: {
    flex: 1,
    minHeight: 108,
    borderRadius: 18,
    padding: 16,
    justifyContent: 'center',
    gap: 7,
  },
  journalButton: {
    backgroundColor: '#684054',
  },
  sportButton: {
    backgroundColor: '#426E70',
  },
  actionTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '600',
  },
  actionDescription: {
    color: '#F1E6EB',
    fontSize: 12,
  },
  discoverySection: {
    alignItems: 'center',
    gap: 14,
  },
  discoveryLine: {
    height: 28,
    width: 1,
    backgroundColor: '#B987A0',
  },
  quoteContainer: {
    width: '100%',
    padding: 20,
    borderRadius: 20,
    gap: 14,
  },
  discoveryLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
  },
  quoteText: {
    fontSize: 16,
    lineHeight: 24,
  },
  readButton: {
    alignSelf: 'flex-start',
    paddingVertical: 8,
  },
  readButtonText: {
    color: '#A96F8D',
    fontWeight: '700',
    fontSize: 13,
  },
  libraryButton: {
    padding: 8,
  },
  libraryText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
