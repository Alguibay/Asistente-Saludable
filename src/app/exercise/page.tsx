'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Activity, History, Flame } from 'lucide-react';
import { ActivityTracker } from '@/components/exercise/ActivityTracker';
import { ActivityHistory } from '@/components/exercise/ActivityHistory';
import { useExerciseStore } from '@/stores/useExerciseStore';

export default function ExercisePage() {
    const [activeTab, setActiveTab] = useState<'tracker' | 'history'>('tracker');
    const { getTodayCalories, syncWithServer } = useExerciseStore();
    const [todayCalories, setTodayCalories] = useState(0);

    useEffect(() => {
        syncWithServer();
    }, [syncWithServer]);

    useEffect(() => {
        const calories = getTodayCalories();
        setTodayCalories(calories);
    }, [getTodayCalories]);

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
                            Ejercicio GPS
                        </h1>
                        <p className="text-sm font-medium mt-1" style={{ color: 'var(--dark-600)' }}>
                            Seguimiento de actividades outdoor
                        </p>
                    </div>
                    <motion.div
                        whileHover={{ rotate: 15, scale: 1.1 }}
                        className="p-4 rounded-3xl glass-strong shadow-glow"
                    >
                        <Activity size={28} style={{ color: 'var(--primary-400)' }} />
                    </motion.div>
                </motion.div>
            </header>

            {/* Calories Summary */}
            {todayCalories > 0 && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="glass-card flex items-center gap-4"
                    style={{
                        background: 'linear-gradient(135deg, rgba(249, 115, 22, 0.15), rgba(234, 88, 12, 0.15))',
                        borderColor: 'rgba(249, 115, 22, 0.2)',
                    }}
                >
                    <div className="p-3 rounded-2xl bg-white/10">
                        <Flame size={32} className="text-orange-400" />
                    </div>
                    <div>
                        <p className="text-sm opacity-60">Calorías Quemadas Hoy</p>
                        <p className="text-3xl font-bold text-orange-400">{todayCalories} kcal</p>
                    </div>
                </motion.div>
            )}

            {/* Tabs */}
            <div className="flex gap-2 p-1 rounded-2xl bg-white/5">
                <button
                    onClick={() => setActiveTab('tracker')}
                    className={`flex-1 py-3 rounded-xl font-bold transition-all ${activeTab === 'tracker'
                            ? 'bg-primary-500/30 text-primary-400'
                            : 'text-white/60 hover:text-white/80'
                        }`}
                >
                    <Activity size={20} className="inline mr-2" />
                    Actividad
                </button>
                <button
                    onClick={() => setActiveTab('history')}
                    className={`flex-1 py-3 rounded-xl font-bold transition-all ${activeTab === 'history'
                            ? 'bg-primary-500/30 text-primary-400'
                            : 'text-white/60 hover:text-white/80'
                        }`}
                >
                    <History size={20} className="inline mr-2" />
                    Historial
                </button>
            </div>

            {/* Content */}
            <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: activeTab === 'tracker' ? -20 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2 }}
            >
                {activeTab === 'tracker' ? <ActivityTracker /> : <ActivityHistory />}
            </motion.div>
        </div>
    );
}
