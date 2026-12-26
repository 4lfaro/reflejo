export type SeverityLevel = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export const SEVERITY_LEVELS: Record<SeverityLevel, { label: string; description: string }> = {
  0: { label: 'Excelencia', description: 'Refuerzo militar positivo.' },
  1: { label: 'Disciplina', description: 'Enfoque firme, sin bajar la guardia.' },
  2: { label: 'Neutral', description: 'Directo y observador.' },
  3: { label: 'Transición', description: 'Analizando tendencias.' },
  4: { label: 'Advertencia', description: 'Inicio de frialdad analítica.' },
  5: { label: 'Firmeza', description: 'Señala patrones de debilidad.' },
  6: { label: 'Severidad', description: 'Confrontación basada en datos.' },
  7: { label: 'Crítico', description: 'Frialdad absoluta, cuestionamiento de motivos.' },
  8: { label: 'Ruthless', description: 'Sin empatía, análisis destructivo.' },
  9: { label: 'Brutal', description: 'Máximo rigor. Confrontación final.' },
};

export interface GoalResult {
  goalId: string;
  completed: boolean;
  importance: number;
}

export const calculateNewSeverity = (
  currentSeverity: SeverityLevel,
  results: GoalResult[]
): SeverityLevel => {
  if (results.length === 0) return currentSeverity;

  // Calculate weighted average
  const totalImportance = results.reduce((acc, r) => acc + r.importance, 0);
  const weightedSuccess = results.reduce((acc, r) => acc + (r.completed ? r.importance : 0), 0);
  const successRatio = weightedSuccess / totalImportance;

  // RULE: "The Weakest Link"
  // If any goal with importance >= 8 is failed, severity increases or stays high.
  const failedVitalGoal = results.some(r => !r.completed && r.importance >= 8);

  let change = 0;
  if (successRatio >= 0.8 && !failedVitalGoal) {
    change = -1; // Excellent performance
  } else if (successRatio < 0.5 || failedVitalGoal) {
    change = 1; // Critical failure or failed vital goal
  } else {
    change = 0; // Moderate performance, stay same
  }

  const newSeverity = Math.min(Math.max(currentSeverity + change, 0), 9) as SeverityLevel;
  return newSeverity;
};

/**
 * Calculates the penalty for missing days.
 */
export const calculateMissedDayPenalty = (
  currentSeverity: SeverityLevel,
  daysMissed: number
): SeverityLevel => {
  if (daysMissed <= 0) return currentSeverity;

  // Penalización proporcional al tiempo de ausencia
  // 1 día = +1, 2 días = +2, 3+ días = +3
  const penalty = Math.min(daysMissed, 3);

  const newSeverity = Math.min(currentSeverity + penalty, 9) as SeverityLevel;
  return newSeverity;
};
