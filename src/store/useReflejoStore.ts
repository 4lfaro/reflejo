import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { SeverityLevel, calculateNewSeverity, calculateMissedDayPenalty } from '@/lib/severity';
import { generateCoachResponse, generateConfrontationMessage } from '@/lib/coach';

export interface Goal {
    id: string;
    text: string;
    reason: string; // "Por qué importa"
    importance: number; // 1-10 level
    isActive: boolean;
}

export interface GoalResult {
    goalId: string;
    completed: boolean;
    importance: number; // Snapshot at time of log
}

export interface DayLog {
    results: GoalResult[]; // Resultados de todos los objetivos activos
    date: string; // ISO Date YYYY-MM-DD
    notes: string; // Reflexión combinada
    coachResponse?: string;
    severityAtTime: SeverityLevel;
}

interface ReflejoState {
    hasOnboarded: boolean;
    goals: Goal[];
    logs: DayLog[];
    severity: SeverityLevel;
    lastInteraction: string | null;
    confrontation: string | null; // Mensaje de bienvenida/confrontación si hubo ausencia
    simulatedDate: string | null;

    // Actions
    setGoals: (goals: Goal[]) => void;
    addLog: (log: Omit<DayLog, 'severityAtTime' | 'date'>) => void;
    setSimulatedDate: (date: string | null) => void;
    checkInactivity: () => void;
    dismissConfrontation: () => void;
    resetProgress: () => void;
}

export const useReflejoStore = create<ReflejoState>()(
    persist(
        (set, get) => ({
            hasOnboarded: false,
            goals: [],
            logs: [],
            severity: 2, // Empieza en Neutral
            lastInteraction: null,
            confrontation: null,
            simulatedDate: null,

            setGoals: (goals) => set({ goals, hasOnboarded: true }),
            setSimulatedDate: (date) => set({ simulatedDate: date }),

            addLog: (logInput) => {
                const state = get();
                const currentSeverity = state.severity;
                const newSeverity = calculateNewSeverity(currentSeverity, logInput.results);
                const today = state.simulatedDate || new Date().toISOString();

                // If coachResponse is missing (unlikely if API is working), we use a generic one or keep it as is
                const finalCoachResponse = logInput.coachResponse || "Registro almacenado.";

                const newLog: DayLog = {
                    ...logInput,
                    date: today,
                    coachResponse: finalCoachResponse,
                    severityAtTime: currentSeverity,
                };

                set((state) => ({
                    logs: [newLog, ...state.logs],
                    severity: newSeverity,
                    lastInteraction: today,
                }));
            },

            checkInactivity: () => {
                const { lastInteraction, severity, simulatedDate } = get();
                if (!lastInteraction) return;

                const lastDate = new Date(lastInteraction);
                const today = simulatedDate ? new Date(simulatedDate) : new Date();

                // Reset a medianoche para comparar días naturales
                const lastDay = new Date(lastDate.getFullYear(), lastDate.getMonth(), lastDate.getDate());
                const currentDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());

                const diffTime = Math.abs(currentDay.getTime() - lastDay.getTime());
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                if (diffDays > 1) {
                    // Si ha pasado más de 1 día (ayer fue el último), aplicar penalización
                    // Por ejemplo, si hoy es martes y el último fue domingo, diffDays = 2. Missed = 1.
                    const missedDays = diffDays - 1;
                    const newSeverity = calculateMissedDayPenalty(severity, missedDays);

                    if (newSeverity !== severity || missedDays > 0) {
                        const msg = generateConfrontationMessage(missedDays, newSeverity);
                        // Only show confrontation if message is not empty (short absence might be ignored by generator)
                        if (msg) {
                            set({ severity: newSeverity, confrontation: msg });
                        }
                        // Always update lastInteraction? No, only on user action. 
                        // But we should probably log this event or just let it be.
                        console.log(`[REFLEJO] Inactividad: ${missedDays} días. Sev: ${severity}->${newSeverity}`);
                    }
                }
            },

            dismissConfrontation: () => set({ confrontation: null }),

            resetProgress: () => set({ hasOnboarded: false, goals: [], logs: [], severity: 2 }),
        }),
        {
            name: 'reflejo-storage',
            storage: createJSONStorage(() => localStorage),
        }
    )
);
