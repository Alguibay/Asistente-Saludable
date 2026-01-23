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
            className="tracker-card sleep v-stack"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
        >
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-3 rounded-2xl" style={{ backgroundColor: 'rgba(139, 92, 246, 0.15)' }}>
                        <Moon size={26} style={{ color: 'var(--sleep-400)' }} />
                    </div>
                    <div className="v-stack-sm" style={{ gap: '2px' }}>
                        <h3 className="text-xl font-bold tracking-tight">Sueño</h3>
                        <p className="text-xs font-bold uppercase tracking-widest opacity-40">
                            Promedio: {weeklyAvg}h
                        </p>
                    </div>
                </div>
            </div>

            {/* Sleep Toggle Button */}
            <motion.button
                onClick={toggleSleep}
                className="w-full py-8 rounded-[32px] flex flex-col items-center gap-4 relative overflow-hidden"
                style={{
                    background: isAwake
                        ? 'linear-gradient(135deg, var(--sleep-500), var(--sleep-600))'
                        : 'linear-gradient(135deg, var(--accent-500), var(--accent-600))',
                    boxShadow: isAwake
                        ? '0 12px 30px rgba(139, 92, 246, 0.4)'
                        : '0 12px 30px rgba(249, 115, 22, 0.4)',
                }}
                whileTap={{ scale: 0.96 }}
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
                            <Moon size={48} color="white" className="drop-shadow-lg" />
                            <span className="text-white text-2xl font-black mt-3 tracking-tight">
                                Buenas Noches 🌙
                            </span>
                            <span className="text-white/70 text-sm font-medium">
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
                            <Sun size={48} color="white" className="drop-shadow-lg" />
                            <span className="text-white text-2xl font-black mt-3 tracking-tight">
                                Buenos Días ☀️
                            </span>
                            <span className="text-white/70 text-sm font-medium">
                                Toca para despertar
                            </span>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Decoration */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 blur-3xl rounded-full -mr-16 -mt-16" />
            </motion.button>

            {/* Last Night Stats */}
            {lastNight && lastNight.duration > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-5 rounded-3xl flex items-center justify-between"
                    style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}
                >
                    <div className="v-stack-sm" style={{ gap: '2px' }}>
                        <p className="text-xs font-bold uppercase tracking-widest opacity-40">Anoche dormiste</p>
                        <span className="text-3xl font-black tracking-tighter" style={{ color: 'var(--sleep-300)' }}>
                            {formatDuration(lastNight.duration)}
                        </span>
                    </div>
                    <div className="text-right v-stack-sm" style={{ gap: '2px' }}>
                        <p className="text-xs font-bold" style={{ color: 'var(--dark-600)' }}>Horario</p>
                        <p className="text-sm font-bold tracking-tight">{formatTime(lastNight.bedtime)} - {formatTime(lastNight.wakeTime)}</p>
                    </div>
                </motion.div>
            )}
        </motion.div>
    );
}
