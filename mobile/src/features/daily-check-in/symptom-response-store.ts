import type { SymptomResponse } from '@/features/daily-check-in/symptom-response';

let responsesByDay: ReadonlyMap<string, SymptomResponse> = new Map();
const listeners = new Set<() => void>();

export function getSymptomResponseSnapshot() {
  return responsesByDay;
}

export function getSymptomResponseForDay(dateKey: string): SymptomResponse {
  return responsesByDay.get(dateKey) ?? { kind: 'unknown' };
}

export function saveSymptomResponse(
  dateKey: string,
  response: SymptomResponse
) {
  const updatedResponses = new Map(responsesByDay);

  if (
    response.kind === 'unknown' ||
    (response.kind === 'symptoms' && response.symptomIds.length === 0)
  ) {
    updatedResponses.delete(dateKey);
  } else {
    updatedResponses.set(dateKey, response);
  }

  responsesByDay = updatedResponses;
  listeners.forEach((listener) => listener());
}

export function subscribeToSymptomResponses(listener: () => void) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}
