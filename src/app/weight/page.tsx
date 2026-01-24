'use client';

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Scale, TrendingDown, TrendingUp, Calendar } from 'lucide-react';
import { useWeightStore } from '@/stores/useWeightStore';

export default function WeightPage() {
    const { getWeekEntries, getWeightChange, syncWithServer } = useWeightStore();
    const weekEntries = getWeekEntries();
    const weightChange = getWeightChange();

    useEffect(() => {
        syncWithServer();
    }, [syncWithServer]);

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });
    };

    return (
        <div className="container v-stack-lg pb-24">
            {/* Header */}
            <header>
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center justify-between"
                >
                    <div>
                        <h1 className="text-3xl font-extrabold text-gradient tracking-tight">
                            Control de Peso
                        </h1>
                        <p className="text-sm font-medium mt-1" style={{ color: 'var(--dark-600)' }}>
                            Seguimiento semanal
                        </p>
                    </div>
                    <motion.div
                        whileHover={{ rotate: 15, scale: 1.1 }}
                        className="p-4 rounded-3xl glass-strong shadow-glow"
                    >
                        <Scale size={28} style={{ color: 'var(--primary-400)' }} />
                    </motion.div>
                </motion.div>
            </header>

            {/* Weight Change Summary */}
            {weightChange && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="glass-card"
                    style={{
                        background: weightChange.change < 0
                            ? 'linear-gradient(135deg, rgba(34, 197, 94, 0.15), rgba(22, 163, 74, 0.15))'
                            : 'linear-gradient(135deg, rgba(239, 68, 68, 0.15), rgba(220, 38, 38, 0.15))',
                        borderColor: weightChange.change < 0 ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                    }}
                >
                    <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-2xl ${weightChange.change < 0 ? 'bg-green-500/20' : 'bg-red-500/20'}`}>
                            {weightChange.change < 0 ? (
                                <TrendingDown size={32} className="text-green-400" />
                            ) : (
                                <TrendingUp size={32} className="text-red-400" />
                            )}
                        </div>
                        <div>
                            <p className="text-sm opacity-60">Cambio esta semana</p>
                            <p className={`text-3xl font-bold ${weightChange.change < 0 ? 'text-green-400' : 'text-red-400'}`}>
                                {weightChange.change > 0 ? '+' : ''}{weightChange.change.toFixed(1)} kg
                            </p>
                            <p className="text-sm opacity-60">
                                {Math.abs(weightChange.percentage).toFixed(1)}%
                            </p>
                        </div>
                    </div>
                </motion.div>
            )}

            {/* Weight History */}
            <div className="v-stack">
                <h3 className="text-sm font-bold uppercase tracking-wider opacity-50 ml-1">
                    Historial (7 días)
                </h3>

                {weekEntries.length > 0 ? (
                    <div className="v-stack">
                        {weekEntries.map((entry, index) => (
                            <motion.div
                                key={entry.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.05 }}
                                className="glass-card"
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 rounded-xl bg-purple-500/20">
                                            <Calendar size={20} className="text-purple-400" />
                                        </div>
                                        <div>
                                            <p className="font-bold">{formatDate(entry.date)}</p>
                                            {entry.notes && (
                                                <p className="text-xs opacity-60 italic">{entry.notes}</p>
                                            )}
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-2xl font-bold text-purple-400">
                                            {entry.weight_kg}
                                        </p>
                                        <p className="text-xs opacity-60">kg</p>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                ) : (
                    <div className="glass-card text-center py-12">
                        <div className="text-6xl mb-4">⚖️</div>
                        <p className="text-lg font-bold mb-2">Sin registros</p>
                        <p className="text-sm opacity-60">Comienza a registrar tu peso diario</p>
                    </div>
                )}
            </div>
        </div>
    );
}
