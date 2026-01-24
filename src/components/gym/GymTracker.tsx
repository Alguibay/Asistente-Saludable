'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Dumbbell, Plus, TrendingUp } from 'lucide-react';
import { useGymStore } from '@/stores/useGymStore';
import { ExerciseSelector } from './ExerciseSelector';

export function GymTracker() {
    const { currentSession, currentExercises, startSession, endSession, getTodayCalories } = useGymStore();
    const [showSelector, setShowSelector] = useState(false);

    const handleStartSession = async () => {
        await startSession();
    };

    const handleEndSession = async () => {
        if (confirm('¿Finalizar sesión de entrenamiento?')) {
            await endSession();
        }
    };

    const totalCalories = getTodayCalories();

    if (!currentSession) {
        return (
            <div className="v-stack">
                {/* Today's Summary */}
                {totalCalories > 0 && (
                    <div className="glass-card">
                        <div className="flex items-center gap-3">
                            <div className="p-3 rounded-2xl bg-orange-500/20">
                                <span className="text-3xl">🔥</span>
                            </div>
                            <div>
                                <p className="text-sm opacity-60">Calorías Quemadas Hoy</p>
                                <p className="text-3xl font-bold">{totalCalories} kcal</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Start Session Button */}
                <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={handleStartSession}
                    className="glass-card flex items-center justify-center gap-3 py-8"
                    style={{
                        background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.2), rgba(236, 72, 153, 0.2))',
                    }}
                >
                    <Dumbbell size={32} className="text-purple-400" />
                    <span className="text-2xl font-bold">Iniciar Sesión de Gym</span>
                </motion.button>

                <div className="glass-card text-center py-8">
                    <div className="text-6xl mb-4">💪</div>
                    <p className="text-lg font-bold mb-2">¿Listo para entrenar?</p>
                    <p className="text-sm opacity-60">Inicia una sesión para registrar tus ejercicios</p>
                </div>
            </div>
        );
    }

    return (
        <div className="v-stack">
            {/* Session Header */}
            <div className="glass-card">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                        <h3 className="text-lg font-bold">Sesión Activa</h3>
                    </div>
                    <div className="text-right">
                        <p className="text-xs opacity-60">Calorías</p>
                        <p className="text-2xl font-bold text-orange-400">
                            {currentExercises.reduce((sum, ex) => sum + ex.caloriesBurned, 0)} kcal
                        </p>
                    </div>
                </div>

                {/* Add Exercise Button */}
                <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowSelector(true)}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-purple-500/20 border-2 border-purple-500/30"
                >
                    <Plus size={20} className="text-purple-400" />
                    <span className="font-bold">Agregar Ejercicio</span>
                </motion.button>
            </div>

            {/* Exercises List */}
            {currentExercises.length > 0 ? (
                <div className="v-stack">
                    <h4 className="text-sm font-bold uppercase tracking-wider opacity-50 ml-1">
                        Ejercicios ({currentExercises.length})
                    </h4>
                    {currentExercises.map((exercise, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="glass-card"
                        >
                            <div className="flex items-start justify-between">
                                <div>
                                    <h5 className="font-bold text-lg mb-1">{exercise.exerciseName}</h5>
                                    <p className="text-sm opacity-60 mb-2 capitalize">{exercise.category}</p>
                                    <div className="flex items-center gap-4 text-sm">
                                        <span className="font-bold">{exercise.sets} × {exercise.reps}</span>
                                        {exercise.weightKg && (
                                            <span className="opacity-60">{exercise.weightKg} kg</span>
                                        )}
                                        {exercise.durationMinutes && (
                                            <span className="opacity-60">{exercise.durationMinutes} min</span>
                                        )}
                                    </div>
                                </div>
                                <div className="text-right">
                                    <span className="text-2xl">🔥</span>
                                    <p className="text-sm font-bold text-orange-400">{exercise.caloriesBurned} kcal</p>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            ) : (
                <div className="glass-card text-center py-8">
                    <div className="text-4xl mb-3">💪</div>
                    <p className="text-sm opacity-60">Agrega ejercicios a tu sesión</p>
                </div>
            )}

            {/* End Session Button */}
            <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={handleEndSession}
                className="glass-card flex items-center justify-center gap-2 py-4 bg-green-500/20 border-2 border-green-500/30"
            >
                <TrendingUp size={24} className="text-green-400" />
                <span className="font-bold text-lg">Finalizar Sesión</span>
            </motion.button>

            {/* Exercise Selector Modal */}
            {showSelector && <ExerciseSelector onClose={() => setShowSelector(false)} />}
        </div>
    );
}
