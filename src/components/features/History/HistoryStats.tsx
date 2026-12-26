'use client';

import React, { useMemo } from 'react';
import { useReflejoStore, GoalResult } from '@/store/useReflejoStore';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export default function HistoryStats() {
    const { logs, simulatedDate, goals } = useReflejoStore();

    const stats = useMemo(() => {
        const now = simulatedDate ? new Date(simulatedDate) : new Date();
        const year = now.getFullYear();
        const month = now.getMonth();

        const firstDayOfMonth = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        const currentMonthLogs = logs.filter(log => {
            const logDate = new Date(log.date);
            return logDate.getFullYear() === year && logDate.getMonth() === month;
        });

        const daysMap = new Map<number, {
            results: GoalResult[];
            notes: string;
            integrityIndex: number;
        }>();

        currentMonthLogs.forEach(log => {
            const day = new Date(log.date).getDate();

            // Calculate integrity index for this day
            const totalImp = log.results.reduce((acc, r) => acc + r.importance, 0);
            const successImp = log.results.reduce((acc, r) => acc + (r.completed ? r.importance : 0), 0);
            const index = totalImp > 0 ? successImp / totalImp : 0;

            daysMap.set(day, {
                results: log.results,
                notes: log.notes || '',
                integrityIndex: index
            });
        });

        // Trend chart data (Current Month Only)
        // Score logic: Cumulative integrity index drift (index - 0.5 baseline)
        const sortedLogs = [...currentMonthLogs].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        let score = 0;
        const trendData = sortedLogs.map(log => {
            const totalImp = log.results.reduce((acc, r) => acc + r.importance, 0);
            const successImp = log.results.reduce((acc, r) => acc + (r.completed ? r.importance : 0), 0);
            const dayIntegrity = totalImp > 0 ? successImp / totalImp : 0;

            // 0.5 is the "neutral" line. 1.0 adds 0.5 points, 0.0 removes 0.5 points.
            score += (dayIntegrity - 0.5) * 2;
            return score;
        });

        return {
            year,
            monthName: now.toLocaleString('es-ES', { month: 'long' }),
            firstDayOfMonth,
            daysInMonth,
            daysMap,
            trendData
        };
    }, [logs, simulatedDate]);

    // Calendar Cells
    const calendarCells = [];
    for (let i = 0; i < stats.firstDayOfMonth; i++) {
        calendarCells.push(<div key={`empty-${i}`} className="h-11 w-full" />);
    }
    for (let day = 1; day <= stats.daysInMonth; day++) {
        const log = stats.daysMap.get(day);

        // Severity color based on integrity index
        // Success >= 0.8 (Green), Failure <= 0.4 (Red), Mixed (Yellowish)
        const dayColorClass = log
            ? (log.integrityIndex >= 0.8
                ? "bg-green-500/20 text-green-400 border-green-500/30"
                : log.integrityIndex <= 0.4
                    ? "bg-red-500/20 text-red-400 border-red-500/30"
                    : "bg-yellow-500/10 text-yellow-500/80 border-yellow-500/20")
            : "bg-white/[0.02] text-white/10 hover:bg-white/[0.05]";

        calendarCells.push(
            <div
                key={day}
                className={cn(
                    "h-11 w-full flex flex-col items-center justify-center text-[10px] font-bold border border-white/[0.03] relative group transition-all duration-300 rounded-sm mb-1",
                    dayColorClass
                )}
            >
                {day}

                {/* 3-Bar Triad Indicators */}
                {log && (
                    <div className="flex gap-0.5 mt-1">
                        {log.results.map((res, idx) => (
                            <div
                                key={idx}
                                className={cn(
                                    "w-1 h-2 rounded-[1px]",
                                    res.completed ? "bg-green-400" : "bg-red-500"
                                )}
                            />
                        ))}
                    </div>
                )}

                {log?.notes && (
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-56 p-3 bg-black/90 backdrop-blur-md border border-white/10 text-[10px] text-white/90 hidden group-hover:block z-50 rounded-lg shadow-2xl pointer-events-none animate-in fade-in zoom-in-95 duration-200">
                        <div className="text-[8px] uppercase tracking-widest text-white/40 mb-1">Nota de Integridad</div>
                        <p className="leading-relaxed italic">"{log.notes}"</p>
                    </div>
                )}
            </div>
        );
    }

    // Advanced Chart Logic (Smooth Curve)
    const chartHeight = 120;
    const chartWidth = 400;
    const padding = 20;
    const data = stats.trendData.length > 0 ? stats.trendData : [0, 0];
    const maxVal = Math.max(...data, 5);
    const minVal = Math.min(...data, -5);
    const range = maxVal - minVal || 1;

    const getX = (i: number) => (i / (data.length - 1 || 1)) * (chartWidth - padding * 2) + padding;
    const getY = (val: number) => chartHeight - (((val - minVal) / range) * (chartHeight - padding * 2) + padding);

    // Render path as a smooth curve (Bezier)
    let pathD = `M ${getX(0)} ${getY(data[0])}`;
    for (let i = 0; i < data.length - 1; i++) {
        const x1 = getX(i);
        const y1 = getY(data[i]);
        const x2 = getX(i + 1);
        const y2 = getY(data[i + 1]);
        const cpX = (x1 + x2) / 2;
        pathD += ` C ${cpX} ${y1}, ${cpX} ${y2}, ${x2} ${y2}`;
    }

    const areaD = data.length > 1
        ? `${pathD} L ${getX(data.length - 1)} ${getY(minVal)} L ${getX(0)} ${getY(minVal)} Z`
        : "";
    const zeroY = getY(0);

    return (
        <div className="w-full max-w-2xl mx-auto space-y-16 py-12 px-6 bg-white/[0.01] backdrop-blur-xl border border-white/[0.05] rounded-3xl mt-16 shadow-2xl animate-in fade-in slide-in-from-bottom-8 duration-1000">
            <div className="space-y-6">
                <div className="flex items-center justify-between px-2">
                    <h3 className="text-[10px] uppercase tracking-[0.4em] font-black text-white/30">Calendario Disciplina</h3>
                    <span className="text-[10px] uppercase tracking-widest font-bold text-primary/60">{stats.monthName} {stats.year}</span>
                </div>

                <div className="grid grid-cols-7 gap-2 p-1">
                    {['Dom', 'Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab'].map((d, i) => (
                        <div key={`${d}-${i}`} className="text-[9px] uppercase tracking-widest text-center font-bold text-white/10 pb-2">{d}</div>
                    ))}
                    {calendarCells}
                </div>
            </div>

            <div className="space-y-8">
                <div className="flex items-center justify-between px-2">
                    <h3 className="text-[10px] uppercase tracking-[0.4em] font-black text-white/30">Inercia Mensual</h3>
                    <div className="flex items-center gap-2">
                        <div className={cn("w-2 h-2 rounded-full animate-pulse", data[data.length - 1] >= 0 ? "bg-green-400" : "bg-red-500")} />
                        <span className="text-[10px] uppercase tracking-widest font-bold text-white/50">
                            Puntaje: {data[data.length - 1]}
                        </span>
                    </div>
                </div>

                <div className="relative h-[160px] w-full bg-gradient-to-b from-white/[0.03] to-transparent rounded-2xl border border-white/[0.05] flex items-center justify-center px-2 overflow-hidden shadow-inner">
                    <svg width="100%" height="100%" viewBox={`0 0 ${chartWidth} ${chartHeight}`} preserveAspectRatio="none" className="overflow-visible">
                        <defs>
                            <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor={data[data.length - 1] >= 0 ? "#4ade80" : "#ef4444"} stopOpacity="0.2" />
                                <stop offset="100%" stopColor="transparent" stopOpacity="0" />
                            </linearGradient>
                        </defs>

                        {/* Horizontal Guides */}
                        {[maxVal, (maxVal + minVal) / 2, minVal, 0].map((v, i) => (
                            <line
                                key={i}
                                x1="0" y1={getY(v)}
                                x2={chartWidth} y2={getY(v)}
                                className="stroke-white/[0.03] stroke-[1]"
                                strokeDasharray="4 4"
                            />
                        ))}

                        {/* Zero line Highlight */}
                        <line
                            x1="0" y1={zeroY} x2={chartWidth} y2={zeroY}
                            className="stroke-white/10 stroke-[1]"
                        />

                        {/* Area Gradient */}
                        {areaD && <path d={areaD} fill="url(#chartGradient)" className="transition-all duration-1000" />}

                        {/* Curve Line */}
                        <path
                            d={pathD}
                            fill="none"
                            stroke={data[data.length - 1] >= 0 ? "#4ade80" : "#f87171"}
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="drop-shadow-[0_0_12px_rgba(74,222,128,0.4)] transition-all duration-1000"
                        />

                        {/* Latest pulse point */}
                        {data.length > 0 && (
                            <g>
                                <circle
                                    cx={getX(data.length - 1)}
                                    cy={getY(data[data.length - 1])}
                                    r="5"
                                    className={cn(
                                        "animate-ping fill-current opacity-40",
                                        data[data.length - 1] >= 0 ? "text-green-400" : "text-red-500"
                                    )}
                                    style={{ transformOrigin: 'center', transformBox: 'fill-box' }}
                                />
                                <circle
                                    cx={getX(data.length - 1)}
                                    cy={getY(data[data.length - 1])}
                                    r="4"
                                    className={data[data.length - 1] >= 0 ? "fill-green-400" : "fill-red-500"}
                                />
                            </g>
                        )}
                    </svg>

                    <div className="absolute top-4 left-4">
                        <span className="text-[8px] uppercase tracking-widest text-white/20 font-black">Performance Trend</span>
                    </div>
                </div>
            </div>

            <div className="pt-4 flex justify-between items-center text-[9px] uppercase tracking-[0.2em] font-bold text-white/20 border-t border-white/5">
                <div className="flex gap-4">
                    <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-green-500" /> Éxito</span>
                    <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-red-600" /> Fracaso</span>
                </div>
                <span>Reflejo Sistema v1.0</span>
            </div>
        </div>
    );
}
