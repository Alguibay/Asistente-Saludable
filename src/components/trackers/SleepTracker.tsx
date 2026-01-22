'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';
import { useSleepStore } from '@/stores/useSleepStore';

export function SleepTracker() {
    const { isAwake, toggleSleep, getTodayEntry, getLastNightSleep, getWeeklyAverage } = useSleepStore();
    const todayEntry = getTodayEntry();
    const lastNight = getLastNightSleep();
    const weeklyAvg = getWeeklyAverage();

    const formatDuration = (minutes: number) => {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return `${hours}h ${mins}m`;
    };

    const formatTime = (isoString: string | null) => {
        if (!isoString) return '--:--';
        return new Date(isoString).toLocaleTimeString('es-ES', {
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <motion.div
            className="tracker-card sleep"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
        >
            <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-xl" style={{ backgroundColor: 'rgba(139, 92, 246, 0.2)' }}>
                    <Moon size={24} style={{ color: 'var(--sleep-400)' }} />
                </div>
                <div>
                    <h3 className="text-lg font-semibold">Sueño</h3>
                    <p className="text-sm" style={{ color: 'var(--dark-600)' }}>
                        Promedio semanal: {weeklyAvg}h
                    </p>
                </div>
            </div>

            {/* Sleep Toggle Button */}
            <motion.button
                onClick={toggleSleep}
                className="w-full py-6 rounded-2xl flex flex-col items-center gap-3 relative overflow-hidden"
                style={{
                    background: isAwake
                        ? 'linear-gradient(135deg, var(--sleep-500), var(--sleep-600))'
                        : 'linear-gradient(135deg, var(--accent-500), var(--accent-600))',
                    boxShadow: isAwake
                        ? '0 4px 20px rgba(139, 92, 246, 0.4)'
                        : '0 4px 20px rgba(249, 115, 22, 0.4)',
                }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 400 }}
            >
                <AnimatePresence mode="wait">
                    {isAwake ? (
                        <motion.div
                            key="sleep"
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: -20, opacity: 0 }}
                            className="flex flex-col items-center"
                        >
                            <Moon size={40} color="white" />
                            <span className="text-white text-xl font-bold mt-2">
                                Buenas Noches 🌙
                            </span>
                            <span className="text-white/70 text-sm">
                                Toca para ir a dormir
                            </span>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="wake"
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: -20, opacity: 0 }}
                            className="flex flex-col items-center"
                        >
                            <Sun size={40} color="white" />
                            <span className="text-white text-xl font-bold mt-2">
                                Buenos Días ☀️
                            </span>
                            <span className="text-white/70 text-sm">
                                Toca para despertar
                            </span>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.button>

            {/* Last Night Stats */}
            {lastNight && lastNight.duration > 0 && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mt-4 p-3 rounded-xl"
                    style={{ backgroundColor: 'rgba(139, 92, 246, 0.1)' }}
                >
                    <p className="text-sm" style={{ color: 'var(--dark-600)' }}>
                        Anoche dormiste:
                    </p>
                    <div className="flex justify-between items-center mt-2">
                        <span className="text-2xl font-bold" style={{ color: 'var(--sleep-400)' }}>
                            {formatDuration(lastNight.duration)}
                        </span>
                        <div className="text-right text-sm" style={{ color: 'var(--dark-600)' }}>
                            <p>{formatTime(lastNight.bedtime)} - {formatTime(lastNight.wakeTime)}</p>
                        </div>
                    </div>
                </motion.div>
            )}
        </motion.div>
    );
}
