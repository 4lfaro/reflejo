'use client';

import React, { useState } from 'react';
import { useReflejoStore, Goal } from '@/store/useReflejoStore';
import { Plus, Trash2, Target, Sparkles, AlertCircle } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export default function GoalSetup() {
    const setGoals = useReflejoStore((state) => state.setGoals);
    const [localGoals, setLocalGoals] = useState<Goal[]>([]);

    const addGoal = () => {
        if (localGoals.length < 3) {
            setLocalGoals([
                ...localGoals,
                { id: crypto.randomUUID(), text: '', reason: '', importance: 5, isActive: true },
            ]);
        }
    };

    // Initialize with 1 goal if empty
    React.useEffect(() => {
        if (localGoals.length === 0) {
            addGoal();
        }
    }, []);

    const removeGoal = (id: string) => {
        setLocalGoals(localGoals.filter((g) => g.id !== id));
    };

    const updateGoal = (id: string, field: keyof Goal, value: string | number) => {
        setLocalGoals(
            localGoals.map((g) => (g.id === id ? { ...g, [field]: value } : g))
        );
    };

    const handleSave = () => {
        const validGoals = localGoals.filter((g) => g.text.trim() && g.reason.trim());
        if (validGoals.length > 0) {
            setGoals(validGoals);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-background text-foreground overflow-x-hidden">
            <div className="w-full max-w-2xl space-y-12 animate-in fade-in duration-1000">

                {/* Header */}
                <div className="text-center space-y-4">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-white/[0.03] border border-white/[0.1] shadow-2xl mb-4">
                        <Target className="text-primary" size={32} />
                    </div>
                    <h2 className="text-4xl font-black tracking-tight uppercase">La Tríada de Disciplina</h2>
                    <p className="text-sm text-white/40 font-serif italic max-w-md mx-auto">
                        "Elige máximo 3 pilares. Si todo es prioridad, nada lo es. Define su importancia vital con honestidad."
                    </p>
                </div>

                <div className="space-y-6">
                    {localGoals.map((goal, index) => (
                        <div
                            key={goal.id}
                            className="relative group bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-[2rem] p-8 space-y-6 shadow-2xl transition-all hover:bg-white/[0.04] animate-in slide-in-from-bottom-4 duration-500"
                        >
                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-3">
                                    <div className="w-6 h-6 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[10px] font-black text-white/40">
                                        0{index + 1}
                                    </div>
                                    <span className="text-[10px] uppercase tracking-[0.3em] font-black text-white/20">
                                        Pilar de Realidad
                                    </span>
                                </div>
                                {localGoals.length > 1 && (
                                    <button
                                        onClick={() => removeGoal(goal.id)}
                                        className="text-red-500/30 hover:text-red-500 hover:bg-red-500/10 p-2 rounded-xl transition-all"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                )}
                            </div>

                            <div className="space-y-4">
                                <input
                                    type="text"
                                    placeholder="¿Qué quieres conseguir?"
                                    value={goal.text}
                                    onChange={(e) => updateGoal(goal.id, 'text', e.target.value)}
                                    className="w-full bg-transparent text-2xl font-black tracking-tight border-b border-white/[0.05] focus:border-white/20 py-3 outline-none transition-all placeholder:text-white/5"
                                />

                                <div className="relative">
                                    <MessageSquare size={14} className="absolute left-0 top-3 text-white/10" />
                                    <input
                                        type="text"
                                        placeholder="Justifica esta carga (¿Por qué es vital?)"
                                        value={goal.reason}
                                        onChange={(e) => updateGoal(goal.id, 'reason', e.target.value)}
                                        className="w-full bg-transparent text-sm text-white/50 pl-6 border-b border-white/[0.03] focus:border-white/10 py-2 outline-none transition-all placeholder:text-white/5 italic font-serif"
                                    />
                                </div>
                            </div>

                            <div className="space-y-4 pt-4">
                                <div className="flex justify-between items-center">
                                    <div className="flex items-center gap-2">
                                        <Activity size={12} className="text-white/20" />
                                        <span className="text-[10px] uppercase tracking-widest font-black text-white/30">Nivel de Gravedad</span>
                                    </div>
                                    <span className={cn(
                                        "text-xs font-black px-3 py-1 rounded-full border transition-all",
                                        goal.importance >= 8 ? "bg-red-500/10 border-red-500/30 text-red-500" : "bg-white/5 border-white/10 text-white/40"
                                    )}>
                                        {goal.importance}/10
                                    </span>
                                </div>
                                <input
                                    type="range"
                                    min="1"
                                    max="10"
                                    className="w-full accent-white h-1.5 bg-white/5 rounded-full appearance-none cursor-pointer hover:bg-white/10 transition-all"
                                    value={goal.importance}
                                    onChange={(e) => updateGoal(goal.id, 'importance', parseInt(e.target.value))}
                                />
                                <div className="flex justify-between text-[8px] uppercase tracking-widest font-bold text-white/10">
                                    <span>Preferible</span>
                                    <span>No Negociable</span>
                                </div>
                            </div>
                        </div>
                    ))}

                    {localGoals.length < 3 && (
                        <button
                            onClick={addGoal}
                            className="group w-full py-8 border border-dashed border-white/10 rounded-[2rem] text-white/20 hover:text-white/60 hover:bg-white/[0.02] hover:border-white/20 transition-all flex flex-col items-center justify-center gap-3 animate-in fade-in duration-1000"
                        >
                            <div className="w-10 h-10 rounded-full border border-white/5 flex items-center justify-center group-hover:scale-110 transition-transform">
                                <Plus size={20} />
                            </div>
                            <span className="text-[10px] uppercase tracking-[0.4em] font-black">Añadir Pilar</span>
                        </button>
                    )}
                </div>

                <div className="space-y-6 pt-4">
                    <button
                        onClick={handleSave}
                        disabled={!localGoals.some(g => g.text.trim() && g.reason.trim())}
                        className="w-full group relative overflow-hidden bg-white text-black py-6 rounded-2xl font-black uppercase tracking-[0.3em] text-xs hover:scale-[1.02] transition-all active:scale-95 disabled:opacity-20 disabled:grayscale disabled:scale-100"
                    >
                        <span className="relative z-10">Sellar Compromiso</span>
                        <div className="absolute inset-0 bg-gradient-to-r from-white via-primary/20 to-white transform translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
                    </button>

                    <div className="flex items-center justify-center gap-2 text-[9px] uppercase tracking-widest text-white/10 font-bold">
                        <Shield size={10} />
                        Protocolo Triad v1.0 activado
                    </div>
                </div>
            </div>
        </div>
    );
}

// Missing icon imports fix
import { MessageSquare, Activity, Shield } from 'lucide-react';
