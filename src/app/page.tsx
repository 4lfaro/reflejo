'use client';

import { useEffect, useState } from 'react';
import { useReflejoStore } from '@/store/useReflejoStore';
import GoalSetup from '@/components/features/Onboarding/GoalSetup';
import DailyCheckin from '@/components/features/Daily/DailyCheckin';
import HistoryStats from '@/components/features/History/HistoryStats';
import { DebugPanel } from '@/components/debug/DebugPanel';

export default function Home() {
    const {
        hasOnboarded,
        lastInteraction,
        checkInactivity,
        logs,
        confrontation,
        dismissConfrontation,
        simulatedDate
    } = useReflejoStore();

    const [isClient, setIsClient] = useState(false);

    // Prevent hydration mismatch y verificar inactividad
    useEffect(() => {
        setIsClient(true);
        checkInactivity();
    }, [checkInactivity]);

    if (!isClient) return null; // Or a loading spinner

    // Logic to determine if we should show GoalSetup or DailyCheckin
    // If not onboarded -> GoalSetup
    // If onboarded -> DailyCheckin (MVP: Always show checkin or summary)

    if (!hasOnboarded) {
        return <GoalSetup />;
    }

    if (confrontation) {
        return (
            <div className="fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-center p-8 text-center animate-in fade-in duration-500">
                <div className="max-w-xl space-y-8">
                    <h2 className="text-4xl font-bold tracking-tighter text-red-600 uppercase">
                        Ausencia Detectada
                    </h2>
                    <p className="text-xl md:text-2xl font-serif text-white/90 leading-relaxed">
                        "{confrontation}"
                    </p>
                    <div className="pt-8">
                        <button
                            onClick={dismissConfrontation}
                            className="bg-red-700 hover:bg-red-600 text-white px-8 py-4 rounded-none uppercase tracking-widest font-bold text-sm transition-all hover:scale-105"
                        >
                            Asumir Consecuencias
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // Check if checkin already done today?
    const today = (simulatedDate || new Date().toISOString()).split('T')[0];
    const lastDate = lastInteraction ? lastInteraction.split('T')[0] : null;
    const isDoneToday = lastDate === today;

    if (isDoneToday) {
        // Encontrar el log de hoy para mostrar mensaje
        // Asumimos logs[0] es el más reciente
        const todayLog = logs.length > 0 && logs[0].date.startsWith(today) ? logs[0] : null;

        return (
            <div className="min-h-screen flex items-center justify-center bg-background text-foreground p-4 text-center">
                <div className="space-y-6 max-w-md animate-in fade-in duration-1000">
                    <h1 className="text-xl uppercase tracking-widest font-bold">Registro Completado</h1>

                    {todayLog && todayLog.coachResponse ? (
                        <div className="bg-muted/10 border-l-2 border-primary p-6 text-left rounded-r-lg shadow-sm">
                            <p className="text-lg font-serif italic mb-4 leading-relaxed">"{todayLog.coachResponse}"</p>
                            <div className="flex justify-end">
                                <span className="text-xs text-muted-foreground uppercase tracking-widest">- Coach (Nivel {todayLog.severityAtTime})</span>
                            </div>
                        </div>
                    ) : (
                        <p className="text-muted-foreground">Tu reflejo de hoy ha sido guardado.</p>
                    )}

                    <p className="text-xs text-muted-foreground/50 mt-12">Vuelve mañana para continuar tu camino.</p>

                    <div className="w-full pt-8">
                        <HistoryStats />
                    </div>
                </div>
                {process.env.NODE_ENV === 'development' && <DebugPanel />}
            </div>
        );
    }

    return (
        <>
            <DailyCheckin />
            {process.env.NODE_ENV === 'development' && <DebugPanel />}
        </>
    );
}


