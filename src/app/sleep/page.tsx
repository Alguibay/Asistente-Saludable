'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Moon, Sun, Clock, Star, TrendingUp } from 'lucide-react';
import { useSleepStore } from '@/stores/useSleepStore';
import { useMounted, formatTimeClient } from '@/hooks/useClientDate';

export default function SleepPage() {
    const { isAwake, toggleSleep, entries, getWeeklyAverage, dailyGoal, setQuality } = useSleepStore();
    const mounted = useMounted();

    const [weeklyAvg, setWeeklyAvg] = useState(0);
    const [completedEntries, setCompletedEntries] = useState<typeof entries>([]);

    useEffect(() => {
        setWeeklyAvg(getWeeklyAverage());
        setCompletedEntries(entries.filter(e => e.duration > 0).slice(-7).reverse());
    }, [entries, getWeeklyAverage]);

    const formatDuration = (minutes: number) => {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return `${hours}h ${mins}m`;
    };

    const formatDateClient = (dateString: string) => {
        if (!mounted) return '';
        try {
            return new Date(dateString).toLocaleDateString('es-ES', {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
            });
        } catch {
            return '';
        }
    };

    return (
        <div className="container">
            <header className="mb-6">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-3"
                >
                    <div className="p-3 rounded-2xl" style={{ backgroundColor: 'rgba(139, 92, 246, 0.2)' }}>
                        <Moon size={28} style={{ color: 'var(--sleep-400)' }} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold">Sueño</h1>
                        <p className="text-sm" style={{ color: 'var(--dark-600)' }}>
                            Descansa mejor cada noche
                        </p>
                    </div>
                </motion.div>
            </header>

            {/* Main Toggle */}
            <motion.button
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                onClick={toggleSleep}
                className="w-full py-10 rounded-3xl flex flex-col items-center gap-4 mb-6"
                style={{
                    background: isAwake
                        ? 'linear-gradient(135deg, var(--sleep-500), var(--sleep-600))'
                        : 'linear-gradient(135deg, var(--accent-500), var(--accent-600))',
                    boxShadow: isAwake
                        ? '0 8px 32px rgba(139, 92, 246, 0.4)'
                        : '0 8px 32px rgba(249, 115, 22, 0.4)',
                }}
                whileTap={{ scale: 0.98 }}
            >
                {isAwake ? (
                    <>
                        <Moon size={64} color="white" />
                        <span className="text-white text-2xl font-bold">Buenas Noches 🌙</span>
                        <span className="text-white/70">Toca para registrar tu hora de dormir</span>
                    </>
                ) : (
                    <>
                        <Sun size={64} color="white" />
                        <span className="text-white text-2xl font-bold">Buenos Días ☀️</span>
                        <span className="text-white/70">Toca para registrar tu despertar</span>
                    </>
                )}
            </motion.button>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4 mb-6">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="glass-card"
                >
                    <TrendingUp size={20} style={{ color: 'var(--sleep-400)' }} className="mb-2" />
                    <p className="text-3xl font-bold" style={{ color: 'var(--sleep-400)' }}>
                        {weeklyAvg}h
                    </p>
                    <p className="text-sm" style={{ color: 'var(--dark-600)' }}>
                        Promedio semanal
                    </p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="glass-card"
                >
                    <Clock size={20} style={{ color: 'var(--sleep-400)' }} className="mb-2" />
                    <p className="text-3xl font-bold" style={{ color: 'var(--sleep-400)' }}>
                        {dailyGoal}h
                    </p>
                    <p className="text-sm" style={{ color: 'var(--dark-600)' }}>
                        Meta diaria
                    </p>
                </motion.div>
            </div>

            {/* Sleep History */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="glass-card"
            >
                <h3 className="font-semibold mb-4">Historial reciente</h3>

                {completedEntries.length === 0 ? (
                    <p className="text-center py-8" style={{ color: 'var(--dark-600)' }}>
                        No hay registros de sueño aún
                    </p>
                ) : (
                    <div className="space-y-3">
                        {completedEntries.map((entry) => (
                            <motion.div
                                key={entry.id}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="flex items-center justify-between p-3 rounded-xl"
                                style={{ backgroundColor: 'rgba(139, 92, 246, 0.1)' }}
                            >
                                <div>
                                    <p className="font-medium">
                                        {mounted ? formatDateClient(entry.date) : ''}
                                    </p>
                                    <p className="text-sm" style={{ color: 'var(--dark-600)' }}>
                                        {mounted ? formatTimeClient(entry.bedtime) : '--:--'} - {mounted ? formatTimeClient(entry.wakeTime) : '--:--'}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p className="text-xl font-bold" style={{ color: 'var(--sleep-400)' }}>
                                        {formatDuration(entry.duration)}
                                    </p>
                                    <div className="flex gap-0.5">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <button
                                                key={star}
                                                onClick={() => setQuality(entry.date, star as 1 | 2 | 3 | 4 | 5)}
                                            >
                                                <Star
                                                    size={14}
                                                    fill={star <= entry.quality ? 'var(--accent-400)' : 'transparent'}
                                                    color={star <= entry.quality ? 'var(--accent-400)' : 'var(--dark-600)'}
                                                />
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </motion.div>
        </div>
    );
}
