export type SymptomResponse =
  | { kind: 'unknown' }
  | { kind: 'none' }
  | { kind: 'symptoms'; symptomIds: readonly string[] };

export type NoSymptomsTransition = {
  next: SymptomResponse;
  requiresConfirmation: boolean;
};

export const MINIMUM_SYMPTOM_STATISTICS_DAYS = 5;
export const MAXIMUM_LIMITED_SYMPTOM_STATISTICS_DAYS = 30;

export type SymptomDataStatus =
  | 'insufficient'
  | 'limited'
  | 'quantity-sufficient';

export function getSymptomDataStatus(dataDays: number): SymptomDataStatus {
  if (dataDays < MINIMUM_SYMPTOM_STATISTICS_DAYS) {
    return 'insufficient';
  }

  if (dataDays <= MAXIMUM_LIMITED_SYMPTOM_STATISTICS_DAYS) {
    return 'limited';
  }

  return 'quantity-sufficient';
}

export function countSymptomDataDays(
  responsesByDay: ReadonlyMap<string, SymptomResponse>
): number {
  let count = 0;

  for (const response of responsesByDay.values()) {
    if (
      response.kind === 'none' ||
      (response.kind === 'symptoms' && response.symptomIds.length > 0)
    ) {
      count += 1;
    }
  }

  return count;
}

export function hasSufficientSymptomData(
  responsesByDay: ReadonlyMap<string, SymptomResponse>
): boolean {
  return countSymptomDataDays(responsesByDay) >= MINIMUM_SYMPTOM_STATISTICS_DAYS;
}

export function toggleNoSymptoms(
  current: SymptomResponse
): NoSymptomsTransition {
  if (current.kind === 'symptoms' && current.symptomIds.length > 0) {
    return { next: current, requiresConfirmation: true };
  }

  return {
    next: current.kind === 'none' ? { kind: 'unknown' } : { kind: 'none' },
    requiresConfirmation: false,
  };
}

export function confirmNoSymptoms(): SymptomResponse {
  return { kind: 'none' };
}

export function addSymptom(
  current: SymptomResponse,
  symptomId: string
): SymptomResponse {
  if (current.kind === 'symptoms') {
    if (current.symptomIds.includes(symptomId)) {
      return current;
    }

    return {
      kind: 'symptoms',
      symptomIds: [...current.symptomIds, symptomId],
    };
  }

  return { kind: 'symptoms', symptomIds: [symptomId] };
}

export function removeSymptom(
  current: SymptomResponse,
  symptomId: string
): SymptomResponse {
  if (current.kind !== 'symptoms') {
    return current;
  }

  const symptomIds = current.symptomIds.filter((id) => id !== symptomId);

  if (symptomIds.length === current.symptomIds.length) {
    return current;
  }

  return symptomIds.length > 0
    ? { kind: 'symptoms', symptomIds }
    : { kind: 'unknown' };
}
