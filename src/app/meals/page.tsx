'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UtensilsCrossed, Camera, Plus, X, Loader2, Sparkles, Coffee, Sun, Moon as MoonIcon, Cookie, Trash2 } from 'lucide-react';
import { useMealStore, MealEntry } from '@/stores/useMealStore';
import { ProgressRing } from '@/components/ui/ProgressRing';

const mealTypeIcons = {
    breakfast: Coffee,
    lunch: Sun,
    dinner: MoonIcon,
    snack: Cookie,
};

const mealTypeLabels = {
    breakfast: 'Desayuno',
    lunch: 'Almuerzo',
    dinner: 'Cena',
    snack: 'Snack',
};

export default function MealsPage() {
    const { getTodayCalories, dailyGoal, addMeal, getTodayMeals, getTodayMacros, analyzePhoto, removeMeal } = useMealStore();
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);
    const [analyzedMeal, setAnalyzedMeal] = useState<Partial<MealEntry> | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const todayCalories = getTodayCalories();
    const progress = Math.min((todayCalories / dailyGoal) * 100, 100);
    const todayMeals = getTodayMeals();
    const macros = getTodayMacros();

    const handlePhotoCapture = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsAnalyzing(true);
        setShowAddModal(true);

        try {
            const reader = new FileReader();
            reader.onload = async (event) => {
                const photoData = event.target?.result as string;
                const analyzed = await analyzePhoto(photoData);
                setAnalyzedMeal(analyzed);
                setIsAnalyzing(false);
            };
            reader.readAsDataURL(file);
        } catch {
            setIsAnalyzing(false);
        }
    };

    const handleConfirmMeal = () => {
        if (analyzedMeal) {
            addMeal(analyzedMeal as Omit<MealEntry, 'id' | 'date' | 'time'>);
            setShowAddModal(false);
            setAnalyzedMeal(null);
        }
    };

    return (
        <div className="container">
            <header className="mb-6">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center justify-between"
                >
                    <div className="flex items-center gap-3">
                        <div className="p-3 rounded-2xl" style={{ backgroundColor: 'rgba(249, 115, 22, 0.2)' }}>
                            <UtensilsCrossed size={28} style={{ color: 'var(--accent-400)' }} />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold">Comidas</h1>
                            <p className="text-sm" style={{ color: 'var(--dark-600)' }}>
                                Tracking con IA
                            </p>
                        </div>
                    </div>

                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={handlePhotoCapture}
                        className="hidden"
                    />

                    <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={() => fileInputRef.current?.click()}
                        className="btn btn-circle"
                        style={{
                            background: 'linear-gradient(135deg, var(--accent-500), var(--accent-600))',
                            boxShadow: '0 4px 14px rgba(249, 115, 22, 0.4)',
                        }}
                    >
                        <Camera size={24} color="white" />
                    </motion.button>
                </motion.div>
            </header>

            {/* Calories Progress */}
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass-card flex items-center justify-between mb-6"
                style={{ borderColor: 'rgba(249, 115, 22, 0.3)' }}
            >
                <ProgressRing
                    progress={progress}
                    size={120}
                    strokeWidth={10}
                    color="var(--accent-500)"
                >
                    <div className="text-center">
                        <span className="text-2xl font-bold" style={{ color: 'var(--accent-400)' }}>
                            {todayCalories}
                        </span>
                        <p className="text-xs" style={{ color: 'var(--dark-600)' }}>kcal</p>
                    </div>
                </ProgressRing>

                <div className="flex-1 ml-6">
                    <p className="text-sm mb-2" style={{ color: 'var(--dark-600)' }}>
                        Meta: {dailyGoal} kcal
                    </p>
                    <p className="text-lg font-bold mb-4">
                        Restantes: <span style={{ color: 'var(--accent-400)' }}>
                            {Math.max(0, dailyGoal - todayCalories)}
                        </span>
                    </p>

                    {/* Macros */}
                    <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="p-2 rounded-lg" style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
                            <p className="text-sm font-bold">{macros.protein}g</p>
                            <p className="text-xs" style={{ color: 'var(--dark-600)' }}>Prot</p>
                        </div>
                        <div className="p-2 rounded-lg" style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
                            <p className="text-sm font-bold">{macros.carbs}g</p>
                            <p className="text-xs" style={{ color: 'var(--dark-600)' }}>Carbs</p>
                        </div>
                        <div className="p-2 rounded-lg" style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
                            <p className="text-sm font-bold">{macros.fat}g</p>
                            <p className="text-xs" style={{ color: 'var(--dark-600)' }}>Grasas</p>
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Today's Meals */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="glass-card"
            >
                <h3 className="font-semibold mb-4">Comidas de hoy</h3>

                {todayMeals.length === 0 ? (
                    <div className="text-center py-8">
                        <Camera size={48} className="mx-auto mb-4" style={{ color: 'var(--dark-600)' }} />
                        <p style={{ color: 'var(--dark-600)' }}>
                            Toma una foto de tu comida para empezar
                        </p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {todayMeals.map((meal) => {
                            const Icon = mealTypeIcons[meal.mealType];
                            return (
                                <motion.div
                                    key={meal.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="flex items-center gap-3 p-3 rounded-xl"
                                    style={{ backgroundColor: 'rgba(249, 115, 22, 0.1)' }}
                                >
                                    <div className="p-2 rounded-lg" style={{ backgroundColor: 'rgba(249, 115, 22, 0.2)' }}>
                                        <Icon size={20} style={{ color: 'var(--accent-400)' }} />
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-medium">{meal.name}</p>
                                        <p className="text-sm" style={{ color: 'var(--dark-600)' }}>
                                            {meal.time} · {mealTypeLabels[meal.mealType]}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold" style={{ color: 'var(--accent-400)' }}>
                                            {meal.calories} kcal
                                        </p>
                                        <button
                                            onClick={() => removeMeal(meal.id)}
                                            className="p-1 rounded hover:bg-white/10"
                                        >
                                            <Trash2 size={14} style={{ color: 'var(--dark-600)' }} />
                                        </button>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                )}
            </motion.div>

            {/* AI Analysis Modal */}
            <AnimatePresence>
                {showAddModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4"
                        style={{ backgroundColor: 'rgba(0, 0, 0, 0.7)' }}
                        onClick={() => !isAnalyzing && setShowAddModal(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="glass-card w-full max-w-sm"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {isAnalyzing ? (
                                <div className="flex flex-col items-center py-8">
                                    <Loader2 size={48} className="animate-spin" style={{ color: 'var(--accent-400)' }} />
                                    <p className="mt-4 text-lg font-semibold">Analizando foto...</p>
                                    <p className="text-sm" style={{ color: 'var(--dark-600)' }}>
                                        La IA está detectando tu comida
                                    </p>
                                </div>
                            ) : analyzedMeal ? (
                                <div className="space-y-4">
                                    <div className="flex items-center gap-2">
                                        <Sparkles size={24} style={{ color: 'var(--celebrate)' }} />
                                        <h3 className="text-lg font-bold">¡Detectado con IA!</h3>
                                    </div>

                                    <div className="p-4 rounded-xl" style={{ backgroundColor: 'rgba(249, 115, 22, 0.1)' }}>
                                        <p className="text-xl font-bold">{analyzedMeal.name}</p>
                                        <p className="text-3xl font-bold mt-2" style={{ color: 'var(--accent-400)' }}>
                                            {analyzedMeal.calories} kcal
                                        </p>
                                    </div>

                                    <div className="grid grid-cols-3 gap-2 text-center">
                                        <div className="p-2 rounded-lg" style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
                                            <p className="text-lg font-bold">{analyzedMeal.protein}g</p>
                                            <p className="text-xs" style={{ color: 'var(--dark-600)' }}>Proteína</p>
                                        </div>
                                        <div className="p-2 rounded-lg" style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
                                            <p className="text-lg font-bold">{analyzedMeal.carbs}g</p>
                                            <p className="text-xs" style={{ color: 'var(--dark-600)' }}>Carbos</p>
                                        </div>
                                        <div className="p-2 rounded-lg" style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
                                            <p className="text-lg font-bold">{analyzedMeal.fat}g</p>
                                            <p className="text-xs" style={{ color: 'var(--dark-600)' }}>Grasas</p>
                                        </div>
                                    </div>

                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => setShowAddModal(false)}
                                            className="btn btn-secondary flex-1"
                                        >
                                            Cancelar
                                        </button>
                                        <button
                                            onClick={handleConfirmMeal}
                                            className="btn btn-primary flex-1"
                                        >
                                            <Plus size={18} />
                                            Agregar
                                        </button>
                                    </div>
                                </div>
                            ) : null}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
