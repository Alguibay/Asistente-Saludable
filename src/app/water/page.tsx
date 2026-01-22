'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Droplets, Target, History } from 'lucide-react';
import { useWaterStore } from '@/stores/useWaterStore';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { useMounted, formatWeekdayClient } from '@/hooks/useClientDate';

export default function WaterPage() {
    const { addGlass, removeGlass, getTodayEntry, getProgress, currentGoal, setGoal, entries } = useWaterStore();
    const mounted = useMounted();

    const [glasses, setGlasses] = useState(0);
    const [progress, setProgress] = useState(0);
    const [last7Days, setLast7Days] = useState<typeof entries>([]);

    useEffect(() => {
        const entry = getTodayEntry();
        setGlasses(entry?.glasses ?? 0);
        setProgress(getProgress());
        setLast7Days(entries.slice(-7));
    }, [entries, getTodayEntry, getProgress]);

    return (
        <div className="container">
            <header className="mb-6">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-3"
                >
                    <div className="p-3 rounded-2xl" style={{ backgroundColor: 'rgba(14, 165, 233, 0.2)' }}>
                        <Droplets size={28} style={{ color: 'var(--water-400)' }} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold">Hidratación</h1>
                        <p className="text-sm" style={{ color: 'var(--dark-600)' }}>
                            Mantente hidratado/a
                        </p>
                    </div>
                </motion.div>
            </header>

            {/* Main Progress */}
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass-card flex flex-col items-center py-8 mb-6"
                style={{ borderColor: 'rgba(14, 165, 233, 0.3)' }}
            >
                <ProgressRing
                    progress={progress}
                    size={200}
                    strokeWidth={14}
                    color="var(--water-500)"
                >
                    <div className="text-center">
                        <motion.span
                            key={glasses}
                            initial={{ scale: 1.3 }}
                            animate={{ scale: 1 }}
                            className="text-5xl font-bold"
                            style={{ color: 'var(--water-400)' }}
                        >
                            {glasses}
                        </motion.span>
                        <p className="text-lg" style={{ color: 'var(--dark-600)' }}>
                            / {currentGoal} vasos
                        </p>
                    </div>
                </ProgressRing>

                <div className="flex gap-4 mt-8">
                    <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={removeGlass}
                        disabled={glasses === 0}
                        className="btn btn-lg btn-secondary w-24"
                        style={{ opacity: glasses === 0 ? 0.5 : 1 }}
                    >
                        − 1
                    </motion.button>
                    <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={addGlass}
                        className="btn btn-lg w-24"
                        style={{
                            background: 'linear-gradient(135deg, var(--water-500), var(--water-600))',
                            color: 'white',
                        }}
                    >
                        + 1
                    </motion.button>
                </div>

                {progress >= 100 && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-6 text-center"
                    >
                        <span className="text-2xl">🎉</span>
                        <p className="font-bold" style={{ color: 'var(--success)' }}>
                            ¡Meta diaria completada!
                        </p>
                    </motion.div>
                )}
            </motion.div>

            {/* Set Goal */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="glass-card mb-6"
            >
                <div className="flex items-center gap-3 mb-4">
                    <Target size={20} style={{ color: 'var(--water-400)' }} />
                    <h3 className="font-semibold">Meta diaria</h3>
                </div>
                <div className="flex gap-2">
                    {[6, 8, 10, 12].map((goal) => (
                        <button
                            key={goal}
                            onClick={() => setGoal(goal)}
                            className={`flex-1 py-2 rounded-lg font-medium transition-all ${currentGoal === goal ? 'text-white' : 'text-white/60'
                                }`}
                            style={{
                                background: currentGoal === goal
                                    ? 'linear-gradient(135deg, var(--water-500), var(--water-600))'
                                    : 'rgba(255,255,255,0.05)',
                            }}
                        >
                            {goal}
                        </button>
                    ))}
                </div>
            </motion.div>

            {/* History */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="glass-card"
            >
                <div className="flex items-center gap-3 mb-4">
                    <History size={20} style={{ color: 'var(--water-400)' }} />
                    <h3 className="font-semibold">Últimos 7 días</h3>
                </div>
                <div className="flex justify-between">
                    {last7Days.map((day) => (
                        <div key={day.id} className="flex flex-col items-center gap-1">
                            <div
                                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
                                style={{
                                    background: day.glasses >= day.goal
                                        ? 'var(--water-500)'
                                        : 'rgba(255,255,255,0.1)',
                                    color: day.glasses >= day.goal ? 'white' : 'var(--dark-600)',
                                }}
                            >
                                {day.glasses}
                            </div>
                            <span className="text-xs" style={{ color: 'var(--dark-600)' }}>
                                {mounted ? formatWeekdayClient(day.date) : '-'}
                            </span>
                        </div>
                    ))}
                    {Array(7 - last7Days.length).fill(0).map((_, i) => (
                        <div key={`empty-${i}`} className="flex flex-col items-center gap-1">
                            <div
                                className="w-8 h-8 rounded-full flex items-center justify-center text-xs"
                                style={{ background: 'rgba(255,255,255,0.05)' }}
                            >
                                -
                            </div>
                            <span className="text-xs" style={{ color: 'var(--dark-600)' }}>-</span>
                        </div>
                    ))}
                </div>
            </motion.div>
        </div>
    );
}
