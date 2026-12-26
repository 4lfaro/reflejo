import { SeverityLevel } from './severity';

export interface CoachResponse {
    message: string;
    tone: 'encouraging' | 'neutral' | 'harsh' | 'critical';
}

/**
 * Genera una respuesta del coach basada en la severidad, cumplimiento y nota.
 * @param severity Nivel de severidad actual (0-4)
 * @param completed Si el usuario cumplió su objetivo
 * @param note Nota del usuario (excusa o detalles)
 * @returns Objeto CoachResponse
 */
export const generateCoachResponse = (
    severity: SeverityLevel,
    completed: boolean,
    note: string
): CoachResponse => {
    // TODO: En el futuro, esto llamará a un LLM real.
    // Por ahora, retornamos respuestas predefinidas para validar el flujo.

    if (completed) {
        switch (severity) {
            case 0: return { message: "¡Bien hecho! Sigue así, el camino se hace paso a paso.", tone: 'encouraging' };
            case 1: return { message: "Cumplido. Mantén el ritmo, no te confíes.", tone: 'neutral' };
            case 2: return { message: "Bien. Es lo que se espera de ti. No bajes la guardia.", tone: 'neutral' };
            case 3: return { message: "Has hecho tu deber. Continúa así si quieres recuperar el control.", tone: 'harsh' };
            case 4: return { message: "Un paso fuera del abismo. No es suficiente, pero es un comienzo.", tone: 'critical' };
        }
    } else {
        switch (severity) {
            case 0: return { message: "No pasa nada, mañana será otro día. Pero cuéntame, ¿qué pasó realmente?", tone: 'encouraging' };
            case 1: return { message: "Cuidado. La constancia es lo único que importa aquí.", tone: 'neutral' };
            case 2: return { message: "Esto no ayuda. Tus excusas no cambian la realidad.", tone: 'harsh' };
            case 3: return { message: "Decepcionante. Si no te tomas esto en serio, ¿quién lo hará?", tone: 'harsh' };
            case 4: return { message: "Inaceptable. Estás perdiendo el control de tu propia vida.", tone: 'critical' };
        }
    }
    return { message: "...", tone: 'neutral' };
};

/**
 * Genera un mensaje de confrontación al volver tras días de ausencia.
 */
export const generateConfrontationMessage = (daysMissed: number, newSeverity: SeverityLevel): string => {
    if (daysMissed < 2) return ""; // Short absence, minimal fuss?

    // Logic based on days missed and resulting severity
    if (daysMissed > 5) {
        return "Has desaparecido. Tu reflejo se desvanece. ¿Realmente te importa esto?";
    }

    if (newSeverity >= 3) {
        return `Han pasado ${daysMissed} días. La inacción es una decisión. Tu severidad ha aumentado.`;
    }

    return `Bienvenido de vuelta. Has perdido ${daysMissed} días de progreso. Recupera el ritmo.`;
};
