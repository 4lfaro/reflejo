'use client';

import React, { useState } from 'react';
import { useReflejoStore } from '@/store/useReflejoStore';
import { MainLayout } from '@/components/layout/MainLayout';
import { Check, X, Shield, Activity, MessageSquare } from 'lucide-react';
import { SEVERITY_LEVELS } from '@/lib/severity';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export default function DailyCheckin() {
    const { goals, logs, addLog, severity } = useReflejoStore();
    const [step, setStep] = useState<'selection' | 'reflection'>('selection');

    // Store results as an object: { goalId: boolean }
    const [goalResults, setGoalResults] = useState<Record<string, boolean>>({});
    const [note, setNote] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const coachInfo = SEVERITY_LEVELS[severity];

    const toggleGoal = (id: string, completed: boolean) => {
        setGoalResults(prev => ({ ...prev, [id]: completed }));
    };

    const allGoalsMarked = goals.every(g => goalResults[g.id] !== undefined);

    const handleSubmit = async () => {
        if (!allGoalsMarked) return;
        setIsLoading(true);

        try {
            const resultsForLog = goals.map(g => ({
                goalId: g.id,
                completed: goalResults[g.id],
                importance: g.importance
            }));

            // Calculate overall compliance for the prompt context
            const history = logs.slice(0, 3).map(l => ({
                date: l.date,
                results: l.results,
                notes: l.notes,
                coachResponse: l.coachResponse
            }));

            const response = await fetch('/api/coach', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    goals: goals.map(g => ({
                        text: g.text,
                        importance: g.importance,
                        completed: goalResults[g.id]
                    })),
                    severity,
                    history,
                    currentLog: {
                        results: resultsForLog,
                        notes: note
                    }
                })
            });

            const data = await response.json();
            const coachMessage = data.message;

            addLog({
                results: resultsForLog,
                notes: note,
                coachResponse: response.ok ? coachMessage : `[Error: ${data.message || 'El coach no responde'}]`
            });

        } catch (error) {
            console.error(error);
            addLog({
                results: goals.map(g => ({ goalId: g.id, completed: goalResults[g.id], importance: g.importance })),
                notes: note,
                coachResponse: "El silencio a veces dice más que mil palabras. (Error de conexión)"
            });
        } finally {
            setIsLoading(false);
        }
    };

    if (goals.length === 0) return <div className="text-center p-20 text-white/20 uppercase tracking-widest text-xs">No hay objetivos definidos.</div>;

    return (
        <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 w-full max-w-xl mx-auto">
            {isLoading ? (
                <div className="flex flex-col items-center justify-center space-y-8 animate-in fade-in duration-700">
                    <div className="relative">
                        <div className="w-20 h-20 border-2 border-white/5 rounded-full"></div>
                        <div className="absolute inset-0 w-20 h-20 border-t-2 border-primary rounded-full animate-spin"></div>
                        <Activity className="absolute inset-0 m-auto text-primary animate-pulse" size={24} />
                    </div>
                    <div className="text-center space-y-2">
                        <p className="text-[10px] uppercase tracking-[0.5em] font-black text-white/30">Procesando Tríada</p>
                        <p className="text-sm font-serif italic text-white/60">"Has elegido tus batallas. Ahora rinde cuentas."</p>
                    </div>
                </div>
            ) : (
                <div className="w-full space-y-12">

                    {/* Visual Header: Severity Card */}
                    <div className="bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-2xl p-6 flex items-center justify-between shadow-2xl animate-in slide-in-from-top-4 duration-1000">
                        <div className="space-y-1">
                            <h3 className="text-[9px] uppercase tracking-[0.3em] font-black text-white/20">Estado del Coach</h3>
                            <div className="flex items-center gap-3">
                                <span className="text-3xl font-black tracking-tighter text-white">{severity}</span>
                                <div className="h-4 w-px bg-white/10"></div>
                                <span className="text-xs uppercase tracking-widest font-bold text-white/60">{coachInfo.label}</span>
                            </div>
                        </div>
                        <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                            <Shield className={cn(
                                "transition-colors duration-500",
                                severity >= 7 ? "text-red-500" : severity >= 4 ? "text-yellow-500" : "text-green-500"
                            )} size={20} />
                        </div>
                    </div>

                    <div className="bg-white/[0.01] backdrop-blur-3xl border border-white/[0.05] rounded-[2.5rem] p-10 space-y-12 shadow-2xl relative overflow-hidden group">
                        <div className="absolute -top-24 -left-24 w-48 h-48 bg-primary/5 rounded-full blur-[80px] group-hover:bg-primary/10 transition-colors duration-700"></div>

                        {step === 'selection' && (
                            <div className="space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-700">
                                <div className="text-center space-y-2">
                                    <h2 className="text-2xl font-black tracking-tighter uppercase">La Tríada de Hoy</h2>
                                    <p className="text-[10px] uppercase tracking-[0.3em] text-white/20">Marca el estado de cada pilar</p>
                                </div>

                                <div className="space-y-4">
                                    {goals.map((goal) => (
                                        <div
                                            key={goal.id}
                                            className={cn(
                                                "p-6 rounded-3xl border transition-all duration-500 flex items-center justify-between gap-4",
                                                goalResults[goal.id] === true ? "bg-green-500/5 border-green-500/20" :
                                                    goalResults[goal.id] === false ? "bg-red-500/5 border-red-500/20" :
                                                        "bg-white/[0.02] border-white/10"
                                            )}
                                        >
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="text-[8px] font-black uppercase tracking-widest text-white/20">Prioridad {goal.importance}</span>
                                                    {goal.importance >= 8 && <div className="w-1 h-1 rounded-full bg-red-500 animate-pulse" />}
                                                </div>
                                                <h4 className="text-sm font-bold text-white/80 truncate leading-tight">{goal.text}</h4>
                                            </div>

                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => toggleGoal(goal.id, false)}
                                                    className={cn(
                                                        "w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300",
                                                        goalResults[goal.id] === false ? "bg-red-500 text-white shadow-[0_0_15px_rgba(239,68,68,0.4)]" : "bg-white/5 text-white/20 hover:bg-white/10"
                                                    )}
                                                >
                                                    <X size={20} />
                                                </button>
                                                <button
                                                    onClick={() => toggleGoal(goal.id, true)}
                                                    className={cn(
                                                        "w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300",
                                                        goalResults[goal.id] === true ? "bg-green-500 text-white shadow-[0_0_15px_rgba(74,222,128,0.4)]" : "bg-white/5 text-white/20 hover:bg-white/10"
                                                    )}
                                                >
                                                    <Check size={20} />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <button
                                    onClick={() => setStep('reflection')}
                                    disabled={!allGoalsMarked}
                                    className="w-full group relative overflow-hidden bg-white text-black py-4 rounded-2xl font-black uppercase tracking-[0.25em] text-[10px] hover:scale-[1.02] transition-all active:scale-95 disabled:opacity-10 shadow-xl"
                                >
                                    <span className="relative z-10">Siguiente Fase</span>
                                </button>
                            </div>
                        )}

                        {step === 'reflection' && (
                            <div className="space-y-8 animate-in fade-in slide-in-from-right-6 duration-700">
                                <div className="space-y-3 text-center">
                                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full border border-white/10 text-[8px] uppercase tracking-[0.3em] font-black text-white/40">
                                        <MessageSquare size={10} />
                                        Reflexión de Integridad
                                    </div>
                                    <h3 className="text-xl font-bold text-white/90">
                                        ¿Cómo explicas tu rendimiento?
                                    </h3>
                                </div>

                                <div className="relative group">
                                    <textarea
                                        value={note}
                                        onChange={(e) => setNote(e.target.value)}
                                        placeholder="Tu honestidad definirá la severidad de mañana..."
                                        className="w-full bg-white/[0.03] border border-white/[0.07] rounded-3xl p-6 text-white text-sm placeholder:text-white/10 focus:outline-none focus:border-white/20 focus:bg-white/[0.05] min-h-[180px] resize-none transition-all duration-300 shadow-inner"
                                        autoFocus
                                    />
                                    <div className="absolute top-4 right-4 text-[9px] font-black text-white/5 uppercase tracking-tighter">Honestidad Requerida</div>
                                </div>

                                <div className="space-y-4">
                                    <button
                                        onClick={handleSubmit}
                                        disabled={!note.trim()}
                                        className="w-full group relative overflow-hidden bg-white text-black py-5 rounded-2xl font-black uppercase tracking-[0.25em] text-xs hover:scale-[1.02] transition-all active:scale-95 disabled:opacity-20"
                                    >
                                        <span className="relative z-10 font-black">Sellar Realidad</span>
                                        <div className="absolute inset-0 bg-gradient-to-r from-white via-primary/20 to-white transform translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
                                    </button>

                                    <button
                                        onClick={() => setStep('selection')}
                                        className="w-full py-2 text-[9px] uppercase tracking-[0.3em] font-bold text-white/20 hover:text-white/60 transition-colors"
                                    >
                                        ← Volver a Decisión
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="text-center">
                        <p className="text-[8px] uppercase tracking-[0.4em] font-medium text-white/10">Reflejo Protocolo de Disciplina // MVP v1.0</p>
                    </div>
                </div>
            )}
        </div>
    );
}
