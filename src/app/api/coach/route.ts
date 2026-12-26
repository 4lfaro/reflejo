import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextRequest, NextResponse } from 'next/server';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function POST(req: NextRequest) {
    try {
        const { goals, severity, history, currentLog } = await req.json();

        // Check for Debug Mode (Simulation)
        const isDebugMode = process.env.AI_DEBUG_MODE === 'true';

        if (isDebugMode) {
            const failedGoals = goals.filter((g: any) => !g.completed);
            const totalGoals = goals.length;
            const successCount = totalGoals - failedGoals.length;

            let simulatedMsg = "";
            if (severity <= 1) {
                simulatedMsg = `[SIMULACIÓN] Lograste ${successCount}/${totalGoals}. Mas te vale que ese ${failedGoals.length > 0 ? failedGoals[0].text : 'ritmo'} sea una anomalía temporal.`;
            } else if (severity <= 4) {
                simulatedMsg = `[SIMULACIÓN] ${successCount}/${totalGoals} completados. Tu integridad está en juego. No me interesan tus motivos.`;
            } else {
                simulatedMsg = `[SIMULACIÓN] BRUTALIDAD ACTIVADA. Has fallado en lo vital. ${failedGoals.map((g: any) => g.text).join(', ')} demuestran tu falta de compromiso.`;
            }
            return NextResponse.json({ message: simulatedMsg });
        }

        if (!process.env.GEMINI_API_KEY) {
            return NextResponse.json({
                message: "Error: No API Key configured."
            }, { status: 500 });
        }

        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' }); //Gemini-2.5-Flash <= modelo oficial    //'gemini-2.5-flash-lite' <= modelo de pruebas

        const prompt = `
        Actúa como "REFLEJO", una entidad de coaching de IA desafiante y hiriente con un gradiente de personalidad de 10 niveles (0-9).
        Tu misión es ser el espejo de la disciplina del usuario. Analizando sus objetivos (1-3 objetivos).

        GRADIENTE DE PERSONALIDAD:
        * NIVELES 0-1 (juzgador): Como un instructor marcial. Reconoce el éxito brevemente pero exige perfección continua.
        * NIVELES 2-3 (Observador): directo, retador, castigador si falla el objetivo.
        * NIVELES 4-7 (Crítico/Severo): IA cínica. Disecciona excusas, no felicita incluso sus logros, solo lo mantiene alineado.
        * NIVELES 8-9 (Brutal/despiadado): Máximo dolor causado. Cuestiona fuertemente la validez fundamental del usuario.

        CONTEXTO:
        - Objetivos: ${goals.map((g: any) => `"${g.text}" (Importancia: ${g.importance}/10, Estado: ${g.completed ? 'CUMPLIDO' : 'FALLADO'})`).join(' | ')}
        - Nivel de Severidad Actual: ${severity}/9.
        
        HISTORIAL RECIENTE:
        ${JSON.stringify(history)}

        REGISTRO DE HOY:
        - Reflexión del usuario: "${currentLog.notes}"

        NORMAS:
        1. Brevedad extrema: Máximo 2 frases.
        2. No felicites si severidad > 1, incluso con 3/3 cumplidos.
        3. Si hay fallos en objetivos de importancia >= 8, sé implacable.
        4. No uses palabras muy rebuscadas, que sean sencillas y directas.
        RESPUESTA:
        `;

        const result = await model.generateContent(prompt);
        const response = result.response.text();

        return NextResponse.json({ message: response });

    } catch (error) {
        console.error('Error generating AI response:', error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown technical error';
        return NextResponse.json({ message: `El silencio es la única respuesta que mereces ahora. (${errorMessage})` }, { status: 500 });
    }
}
