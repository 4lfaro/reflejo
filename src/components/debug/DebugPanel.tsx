'use client';

import { useReflejoStore } from '@/store/useReflejoStore';
import { useEffect, useState } from 'react';

export const DebugPanel = () => {
    const store = useReflejoStore();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) return null;

    return (
        <div className="fixed bottom-4 right-4 p-4 bg-black/90 text-green-400 font-mono text-xs rounded border border-green-800 shadow-2xl z-50 max-w-sm overflow-auto max-h-96 opacity-80 hover:opacity-100 transition-opacity">
            <h4 className="font-bold border-b border-green-800 mb-2">🕵️ DEBUG MODE</h4>

            <div className="space-y-2">
                <div>
                    <span className="text-gray-500">Severity:</span> <span className="text-lg font-bold">{store.severity}</span>
                </div>
                <div>
                    <span className="text-gray-500">Last Interaction:</span><br />
                    {store.lastInteraction || 'null'}
                </div>
                <div>
                    <span className="text-gray-500">Has Onboarded:</span> {store.hasOnboarded ? 'YES' : 'NO'}
                </div>
                <div>
                    <span className="text-gray-500">Goals:</span> {store.goals.length}
                </div>

                <div className="border-t border-green-900 pt-2">
                    <span className="text-gray-500">Logs ({store.logs.length}):</span>
                    <ul className="max-h-32 overflow-y-auto mt-1 space-y-1">
                        {store.logs.map((log, i) => (
                            <li key={i} className="border-l border-green-700 pl-2">
                                <div>{log.date}</div>
                                <div className="truncate text-gray-400">{log.coachResponse || 'No response'}</div>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="border-t border-green-900 pt-2 mt-2 flex flex-col gap-2">
                    <div className="flex flex-col gap-1 mb-2">
                        <span className="text-gray-500 uppercase text-[10px]">Simular Tiempo</span>
                        <div className="flex gap-2">
                            <input
                                type="date"
                                className="bg-black/50 border border-green-900 rounded px-1 flex-1 text-[10px]"
                                value={store.simulatedDate ? store.simulatedDate.split('T')[0] : ''}
                                onChange={(e) => {
                                    if (e.target.value) {
                                        const now = new Date();
                                        const [y, m, d] = e.target.value.split('-').map(Number);
                                        const newDate = new Date(y, m - 1, d, now.getHours(), now.getMinutes());
                                        store.setSimulatedDate(newDate.toISOString());
                                    }
                                }}
                            />
                            <button
                                onClick={() => store.setSimulatedDate(null)}
                                className="bg-green-900/30 hover:bg-green-800 text-green-400 px-2 py-1 rounded text-[10px]"
                                title="Reset a tiempo real"
                            >
                                ACTUAL
                            </button>
                        </div>
                        {store.simulatedDate && (
                            <div className="text-[9px] text-yellow-500/70 italic">
                                Modo Simulación Activo
                            </div>
                        )}
                    </div>

                    <button
                        onClick={() => store.resetProgress()}
                        className="bg-red-900/50 hover:bg-red-800 text-white px-2 py-1 rounded"
                    >
                        🗑️ Reset All Data
                    </button>
                    <button
                        onClick={() => {
                            const d = new Date(store.simulatedDate || new Date());
                            d.setDate(d.getDate() - 3);
                            store.setSimulatedDate(d.toISOString());
                            alert('Time Travel: -3 días. Recarga para re-evaluar estados.');
                        }}
                        className="bg-blue-900/50 hover:bg-blue-800 text-white px-2 py-1 rounded"
                    >
                        ⏪ Simular 3 días ausencia
                    </button>
                    <button
                        onClick={() => {
                            const d = new Date(store.simulatedDate || new Date());
                            d.setDate(d.getDate() + 1);
                            store.setSimulatedDate(d.toISOString());
                            window.location.reload();
                        }}
                        className="bg-yellow-900/50 hover:bg-yellow-800 text-white px-2 py-1 rounded"
                    >
                        ⏩ Simular Día Siguiente
                    </button>
                </div>
            </div>
        </div>
    );
};
