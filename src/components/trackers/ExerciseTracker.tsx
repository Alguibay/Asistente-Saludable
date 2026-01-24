'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Dumbbell, Flame, TrendingUp } from 'lucide-react';
import { useExerciseStore } from '@/stores/useExerciseStore';
import { useGymStore } from '@/stores/useGymStore';
import { useMealStore } from '@/stores/useMealStore';
import { useEffect, useState } from 'react';

export function ExerciseTracker() {
    const { getTodayCalories: getExerciseCalories } = useExerciseStore();
    const { getTodayCalories: getGymCalories } = useGymStore();
    const { getTodayCalories: getMealCalories } = useMealStore();
    const [totalBurned, setTotalBurned] = useState(0);
    const [netCalories, setNetCalories] = useState(0);

    useEffect(() => {
        const exerciseCals = getExerciseCalories();
        const gymCals = getGymCalories();
        const mealCals = getMealCalories();

        const burned = exerciseCals + gymCals;
        setTotalBurned(burned);
        setNetCalories(mealCals - burned);
    }, [getExerciseCalories, getGymCalories, getMealCalories]);

    return (
        <Link href="/exercise">
            <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="glass-card cursor-pointer"
            >
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <div className="p-3 rounded-2xl bg-orange-500/20">
                            <Dumbbell size={24} className="text-orange-400" />
                        </div>
                        <div>
                            <h3 className="font-bold text-lg">Ejercicio</h3>
                            <p className="text-xs opacity-60">Calorías quemadas</p>
                        </div>
                    </div>
                    <div className="text-right">
                        <div className="flex items-center gap-1">
                            <Flame size={20} className="text-orange-400" />
                            <span className="text-2xl font-bold text-orange-400">{totalBurned}</span>
                        </div>
                        <p className="text-xs opacity-60">kcal</p>
                    </div>
                </div>

                {/* Net Calories */}
                {totalBurned > 0 && (
                    <div className="pt-3 border-t border-white/10">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <TrendingUp size={16} className="text-primary-400" />
                                <span className="text-sm font-bold">Balance Neto</span>
                            </div>
                            <span className={`text-sm font-bold ${netCalories > 0 ? 'text-red-400' : 'text-green-400'}`}>
                                {netCalories > 0 ? '+' : ''}{netCalories} kcal
                            </span>
                        </div>
                    </div>
                )}
            </motion.div>
        </Link>
    );
}
