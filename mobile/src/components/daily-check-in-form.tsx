import { useCallback, useState, type ReactNode } from 'react';
import { Link, useFocusEffect } from 'expo-router';
import { AppState, Pressable, StyleSheet, Text, View } from 'react-native';

import { ScreenContainer } from '@/components/layout/screen-container';
import { useAppTheme } from '@/contexts/theme-context';
import {
  confirmNoSymptoms,
  toggleNoSymptoms,
  type SymptomResponse,
} from '@/features/daily-check-in/symptom-response';
import {
  getSymptomResponseForDay,
  saveSymptomResponse,
} from '@/features/daily-check-in/symptom-response-store';

const bleedingIntensityOptions = [
  { label: 'Légère', value: 1 },
  { label: 'Moyenne', value: 2 },
  { label: 'Abondante', value: 3 },
] as const;

type BleedingIntensity = (typeof bleedingIntensityOptions)[number]['value'];
type CalendarMonth = {
  year: number;
  month: number;
};

const monthNames = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre',
] as const;

const weekdays = [
  { short: 'L', full: 'Lundi' },
  { short: 'M', full: 'Mardi' },
  { short: 'M', full: 'Mercredi' },
  { short: 'J', full: 'Jeudi' },
  { short: 'V', full: 'Vendredi' },
  { short: 'S', full: 'Samedi' },
  { short: 'D', full: 'Dimanche' },
];

type ChoiceButtonProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
  accessibilityLabel?: string;
};

function ChoiceButton({
  label,
  selected,
  onPress,
  accessibilityLabel,
}: ChoiceButtonProps) {
  const { colors } = useAppTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        styles.choice,
        {
          backgroundColor: selected
            ? colors.backgroundSelected
            : colors.backgroundElement,
          borderColor: selected ? colors.textSecondary : 'transparent',
        },
      ]}
    >
      <Text style={[styles.choiceText, { color: colors.text }]}>
        {label}
      </Text>
    </Pressable>
  );
}

type FormSectionProps = {
  title: string;
  children: ReactNode;
};

function FormSection({ title, children }: FormSectionProps) {
  const { colors } = useAppTheme();

  return (
    <View
      style={[
        styles.section,
        { backgroundColor: colors.backgroundElement },
      ]}
    >
      <Text
        accessibilityRole="header"
        style={[styles.sectionTitle, { color: colors.text }]}
      >
        {title}
      </Text>
      {children}
    </View>
  );
}

type PendingFieldProps = {
  title: string;
  detail: string;
  statusLabel?: string;
};

function PendingField({
  title,
  detail,
  statusLabel = 'À définir',
}: PendingFieldProps) {
  const { colors } = useAppTheme();

  return (
    <View style={styles.pendingField}>
      <View style={styles.pendingHeader}>
        <Text style={[styles.fieldTitle, { color: colors.text }]}>
          {title}
        </Text>
        <Text style={[styles.pendingLabel, { color: colors.textSecondary }]}>
          {statusLabel}
        </Text>
      </View>
      <Text style={[styles.detail, { color: colors.textSecondary }]}>
        {detail}
      </Text>
    </View>
  );
}

function getLocalDateKey(date: Date) {
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getDateParts(dateKey: string) {
  return {
    year: Number(dateKey.slice(0, 4)),
    month: Number(dateKey.slice(5, 7)),
    day: Number(dateKey.slice(8, 10)),
  };
}

function formatLocalDate(dateKey: string) {
  const { year, month, day } = getDateParts(dateKey);
  return `${day} ${monthNames[month - 1]} ${year}`;
}

function isLeapYear(year: number) {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

function getDaysInMonth(year: number, month: number) {
  if (month === 2) {
    return isLeapYear(year) ? 29 : 28;
  }

  return [4, 6, 9, 11].includes(month) ? 30 : 31;
}

function getWeekday(year: number, month: number, day: number) {
  const monthOffsets: Record<number, number> = {
    1: 0,
    2: 3,
    3: 2,
    4: 5,
    5: 0,
    6: 3,
    7: 5,
    8: 1,
    9: 4,
    10: 6,
    11: 2,
    12: 4,
  };
  const adjustedYear = month < 3 ? year - 1 : year;

  return (
    (adjustedYear +
      Math.floor(adjustedYear / 4) -
      Math.floor(adjustedYear / 100) +
      Math.floor(adjustedYear / 400) +
      monthOffsets[month] +
      day) %
    7
  );
}

function createDateKey(year: number, month: number, day: number) {
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function shiftMonth({ year, month }: CalendarMonth, amount: number) {
  const shiftedMonth = month + amount;

  if (shiftedMonth < 1) {
    return { year: year - 1, month: 12 };
  }
  if (shiftedMonth > 12) {
    return { year: year + 1, month: 1 };
  }

  return { year, month: shiftedMonth };
}

type DateSelectorProps = {
  selectedDate: string;
  onSelectDate: (dateKey: string) => void;
};

function DateSelector({
  selectedDate,
  onSelectDate,
}: DateSelectorProps) {
  const { colors } = useAppTheme();
  const [{ year, month }, setVisibleMonth] = useState<CalendarMonth>(() => {
    const { year: selectedYear, month: selectedMonth } =
      getDateParts(selectedDate);
    return { year: selectedYear, month: selectedMonth };
  });
  const [todayKey, setTodayKey] = useState(() =>
    getLocalDateKey(new Date())
  );

  useFocusEffect(
    useCallback(() => {
      let midnightTimeout: ReturnType<typeof setTimeout> | undefined;
      let focusRefreshTimeout: ReturnType<typeof setTimeout> | undefined;
      let appIsActive =
        AppState.currentState !== 'background' &&
        AppState.currentState !== 'inactive';

      function clearMidnightTimeout() {
        if (midnightTimeout !== undefined) {
          clearTimeout(midnightTimeout);
          midnightTimeout = undefined;
        }
      }

      function scheduleNextMidnight(now: Date) {
        clearMidnightTimeout();

        if (!appIsActive) {
          return;
        }

        const nextMidnight = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate() + 1
        );
        const delay = Math.max(1, nextMidnight.getTime() - now.getTime());

        midnightTimeout = setTimeout(() => {
          midnightTimeout = undefined;
          refreshToday();
        }, delay);
      }

      function refreshToday() {
        const now = new Date();
        const nextTodayKey = getLocalDateKey(now);

        setTodayKey((current) =>
          current === nextTodayKey ? current : nextTodayKey
        );
        scheduleNextMidnight(now);
      }

      const subscription = AppState.addEventListener('change', (state) => {
        appIsActive = state === 'active';

        if (appIsActive) {
          refreshToday();
        } else {
          clearMidnightTimeout();
        }
      });

      if (appIsActive) {
        focusRefreshTimeout = setTimeout(() => {
          focusRefreshTimeout = undefined;
          refreshToday();
        }, 0);
      }

      return () => {
        if (focusRefreshTimeout !== undefined) {
          clearTimeout(focusRefreshTimeout);
        }
        clearMidnightTimeout();
        subscription.remove();
      };
    }, [])
  );

  const { year: todayYear, month: todayMonth } = getDateParts(todayKey);
  const monthStartOffset = (getWeekday(year, month, 1) + 6) % 7;
  const daysInMonth = getDaysInMonth(year, month);
  const dates = Array.from({ length: 42 }, (_, index) => {
    const day = index - monthStartOffset + 1;
    return day > 0 && day <= daysInMonth
      ? createDateKey(year, month, day)
      : null;
  });
  const canShowNextMonth =
    year < todayYear || (year === todayYear && month < todayMonth);
  const canShowPreviousMonth = year > 0 || month > 1;
  const monthLabel = `${monthNames[month - 1]} ${year}`;

  function selectDate(dateKey: string) {
    if (dateKey > getLocalDateKey(new Date())) {
      return;
    }

    onSelectDate(dateKey);
  }

  return (
    <View style={styles.dateSelector}>
      <View style={styles.calendarHeader}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Mois précédent"
          accessibilityState={{ disabled: !canShowPreviousMonth }}
          disabled={!canShowPreviousMonth}
          onPress={() =>
            setVisibleMonth((current) => shiftMonth(current, -1))
          }
          style={[
            styles.calendarNavButton,
            { backgroundColor: colors.backgroundSelected },
            !canShowPreviousMonth && styles.disabledControl,
          ]}
        >
          <Text style={[styles.calendarNavText, { color: colors.text }]}>
            ‹
          </Text>
        </Pressable>
        <Text
          accessibilityRole="header"
          style={[styles.calendarMonth, { color: colors.text }]}
        >
          {monthLabel}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Mois suivant"
          accessibilityState={{ disabled: !canShowNextMonth }}
          disabled={!canShowNextMonth}
          onPress={() =>
            setVisibleMonth((current) => shiftMonth(current, 1))
          }
          style={[
            styles.calendarNavButton,
            { backgroundColor: colors.backgroundSelected },
            !canShowNextMonth && styles.disabledControl,
          ]}
        >
          <Text style={[styles.calendarNavText, { color: colors.text }]}>
            ›
          </Text>
        </Pressable>
      </View>

      <View style={styles.calendarWeekRow}>
        {weekdays.map(({ short, full }) => (
          <Text
            key={full}
            accessibilityLabel={full}
            style={[styles.calendarWeekday, { color: colors.textSecondary }]}
          >
            {short}
          </Text>
        ))}
      </View>

      {Array.from({ length: 6 }, (_, weekIndex) => (
        <View key={`week-${weekIndex}`} style={styles.calendarWeekRow}>
          {dates
            .slice(weekIndex * 7, weekIndex * 7 + 7)
            .map((date, dayIndex) => {
              if (!date) {
                return (
                  <View
                    key={`empty-${weekIndex}-${dayIndex}`}
                    style={styles.calendarDay}
                  />
                );
              }

              const isSelected = date === selectedDate;
              const isToday = date === todayKey;
              const isFuture = date > todayKey;
              const { day } = getDateParts(date);

              return (
                <Pressable
                  key={date}
                  accessibilityRole="button"
                  accessibilityLabel={formatLocalDate(date)}
                  accessibilityState={{
                    selected: isSelected,
                    disabled: isFuture,
                  }}
                  disabled={isFuture}
                  onPress={() => selectDate(date)}
                  style={[
                    styles.calendarDay,
                    styles.calendarDayButton,
                    {
                      backgroundColor: isSelected
                        ? colors.backgroundSelected
                        : 'transparent',
                      borderColor:
                        isSelected || isToday
                          ? colors.textSecondary
                          : 'transparent',
                    },
                    isFuture && styles.disabledControl,
                  ]}
                >
                  <Text
                    style={[
                      styles.calendarDayText,
                      { color: isFuture ? colors.textSecondary : colors.text },
                    ]}
                  >
                    {day}
                  </Text>
                </Pressable>
              );
            })}
        </View>
      ))}
    </View>
  );
}

export function DailyCheckInForm() {
  const { colors } = useAppTheme();
  const [hasPeriod, setHasPeriod] = useState(false);
  const [hasSpotting, setHasSpotting] = useState(false);
  const [bleedingIntensity, setBleedingIntensity] =
    useState<BleedingIntensity | null>(null);
  const [symptomResponse, setSymptomResponse] =
    useState<SymptomResponse>(() =>
      getSymptomResponseForDay(getLocalDateKey(new Date()))
    );
  const [confirmingNoSymptoms, setConfirmingNoSymptoms] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState(() =>
    getLocalDateKey(new Date())
  );

  function togglePeriod() {
    const nextHasPeriod = !hasPeriod;
    setHasPeriod(nextHasPeriod);

    if (!nextHasPeriod) {
      setBleedingIntensity(null);
    }
  }

  function toggleNoSymptomsDeclaration() {
    const transition = toggleNoSymptoms(symptomResponse);

    if (transition.requiresConfirmation) {
      setConfirmingNoSymptoms(true);
      return;
    }

    setSymptomResponse(transition.next);
    setSaveMessage(null);
  }

  function selectDate(dateKey: string) {
    setSelectedDate(dateKey);
    setSymptomResponse(getSymptomResponseForDay(dateKey));
    setConfirmingNoSymptoms(false);
    setSaveMessage(null);
  }

  function saveSymptoms() {
    saveSymptomResponse(selectedDate, symptomResponse);
    setSaveMessage(
      symptomResponse.kind === 'unknown'
        ? 'La réponse a été effacée; cette journée reste inconnue.'
        : 'Réponse enregistrée en mémoire pour ce prototype.'
    );
  }

  return (
    <ScreenContainer scrollable contentStyle={styles.content}>
      <View style={styles.header}>
        <Link href="/" asChild>
          <Pressable
            accessibilityRole="button"
            style={StyleSheet.flatten([
              styles.backButton,
              { backgroundColor: colors.backgroundSelected },
            ])}
          >
            <Text style={[styles.backText, { color: colors.text }]}>
              Retour
            </Text>
          </Pressable>
        </Link>

        <Text
          accessibilityRole="header"
          style={[styles.title, { color: colors.text }]}
        >
          Bilan quotidien
        </Text>
        <Text style={[styles.date, { color: colors.textSecondary }]}>
          {formatLocalDate(selectedDate)}
        </Text>
      </View>

      <View
        style={[
          styles.notice,
          { backgroundColor: colors.backgroundSelected },
        ]}
      >
        <Text style={[styles.noticeTitle, { color: colors.text }]}>
          Prototype — saisie temporaire
        </Text>
        <Text style={[styles.detail, { color: colors.textSecondary }]}>
          Aucune donnée n’est enregistrée durablement ni synchronisée. La
          réponse sur les symptômes est gardée en mémoire pour ce prototype.
        </Text>
      </View>

      <FormSection title="Date du bilan">
        <Text style={[styles.detail, { color: colors.textSecondary }]}>
          Choisissez aujourd’hui ou une date passée. Les dates futures ne sont
          pas disponibles.
        </Text>
        <DateSelector
          selectedDate={selectedDate}
          onSelectDate={selectDate}
        />
      </FormSection>

      <FormSection title="Saignements">
        <Text style={[styles.detail, { color: colors.textSecondary }]}>
          Les règles et le spotting sont des déclarations distinctes.
        </Text>
        <View style={styles.choices}>
          <ChoiceButton
            label="Règles"
            selected={hasPeriod}
            onPress={togglePeriod}
          />
          <ChoiceButton
            label="Spotting"
            selected={hasSpotting}
            onPress={() => setHasSpotting((current) => !current)}
          />
        </View>

        {hasPeriod && (
          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldTitle, { color: colors.text }]}>
              Intensité des règles
            </Text>
            <View style={styles.choices}>
              {bleedingIntensityOptions.map(({ label, value }) => (
                <ChoiceButton
                  key={value}
                  label={label}
                  selected={bleedingIntensity === value}
                  onPress={() => setBleedingIntensity(value)}
                />
              ))}
              {bleedingIntensity !== null && (
                <ChoiceButton
                  label="Effacer"
                  accessibilityLabel="Effacer l’intensité des règles"
                  selected={false}
                  onPress={() => setBleedingIntensity(null)}
                />
              )}
            </View>
          </View>
        )}
      </FormSection>

      <FormSection title="Bien-être">
        <PendingField
          title="Sommeil"
          statusLabel="Saisie indisponible"
          detail="La durée est exprimée en minutes entières. La saisie n’est pas disponible dans ce prototype."
        />
        <PendingField
          title="Humeur"
          detail="Les choix de l’échelle restent à définir. La saisie n’est pas disponible."
        />
        <PendingField
          title="Stress"
          detail="Les choix de l’échelle restent à définir. La saisie n’est pas disponible."
        />
        <PendingField
          title="Énergie"
          detail="Les choix de l’échelle restent à définir. La saisie n’est pas disponible."
        />
      </FormSection>

      <FormSection title="Symptômes">
        <Text style={[styles.detail, { color: colors.textSecondary }]}>
          Catalogue de symptômes : À définir. Aucun choix n’est disponible
          dans ce prototype.
        </Text>
        <Text style={[styles.detail, { color: colors.textSecondary }]}>
          Sans déclaration explicite, l’état reste inconnu.
        </Text>
        <View style={styles.choices}>
          <ChoiceButton
            label="Aucun symptôme"
            selected={symptomResponse.kind === 'none'}
            onPress={toggleNoSymptomsDeclaration}
          />
        </View>
        {confirmingNoSymptoms && (
          <View style={styles.confirmation}>
            <Text style={[styles.detail, { color: colors.text }]}>
              Déclarer « Aucun symptôme » supprimera les symptômes déjà
              sélectionnés.
            </Text>
            <View style={styles.choices}>
              <ChoiceButton
                label="Annuler"
                selected={false}
                onPress={() => setConfirmingNoSymptoms(false)}
              />
              <ChoiceButton
                label="Confirmer"
                selected={false}
                onPress={() => {
                  setSymptomResponse(confirmNoSymptoms());
                  setConfirmingNoSymptoms(false);
                  setSaveMessage(null);
                }}
              />
            </View>
          </View>
        )}
        <Pressable
          accessibilityRole="button"
          onPress={saveSymptoms}
          style={[
            styles.saveButton,
            { backgroundColor: colors.backgroundSelected },
          ]}
        >
          <Text style={[styles.saveButtonText, { color: colors.text }]}>
            Enregistrer la réponse symptômes
          </Text>
        </Pressable>
        {saveMessage && (
          <Text
            accessibilityLiveRegion="polite"
            style={[styles.detail, { color: colors.textSecondary }]}
          >
            {saveMessage}
          </Text>
        )}
      </FormSection>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 16,
    paddingTop: 16,
    paddingBottom: 32,
  },
  header: {
    gap: 8,
  },
  backButton: {
    alignSelf: 'flex-start',
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  backText: {
    fontSize: 15,
    fontWeight: '600',
  },
  title: {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: '700',
  },
  date: {
    fontSize: 14,
    lineHeight: 20,
  },
  notice: {
    padding: 16,
    borderRadius: 16,
    gap: 6,
  },
  noticeTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  section: {
    padding: 16,
    borderRadius: 18,
    gap: 14,
  },
  sectionTitle: {
    fontSize: 19,
    lineHeight: 26,
    fontWeight: '700',
  },
  detail: {
    fontSize: 14,
    lineHeight: 20,
  },
  choices: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  choice: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  choiceText: {
    fontSize: 14,
    fontWeight: '600',
  },
  fieldGroup: {
    gap: 10,
  },
  confirmation: {
    gap: 10,
  },
  fieldTitle: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '600',
  },
  pendingField: {
    gap: 4,
  },
  pendingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  saveButton: {
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
    paddingHorizontal: 16,
  },
  saveButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  pendingLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  dateSelector: {
    gap: 8,
  },
  calendarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  calendarNavButton: {
    width: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  calendarNavText: {
    fontSize: 26,
    lineHeight: 30,
    fontWeight: '600',
  },
  calendarMonth: {
    fontSize: 16,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  calendarWeekRow: {
    flexDirection: 'row',
  },
  calendarWeekday: {
    flex: 1,
    minHeight: 32,
    textAlign: 'center',
    textAlignVertical: 'center',
    fontSize: 13,
    fontWeight: '600',
  },
  calendarDay: {
    flex: 1,
    minHeight: 42,
  },
  calendarDayButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: 1,
  },
  calendarDayText: {
    fontSize: 14,
    fontWeight: '600',
  },
  disabledControl: {
    opacity: 0.45,
  },
});
