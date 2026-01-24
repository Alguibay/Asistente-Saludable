'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search, Plus } from 'lucide-react';
import { useGymStore } from '@/stores/useGymStore';
import { useUserStore } from '@/stores/useUserStore';
import { DbGymExercise } from '@/lib/supabase';

interface ExerciseSelectorProps {
    onClose: () => void;
}

const categoryEmojis: Record<string, string> = {
    chest: '💪',
    back: '🦾',
    legs: '🦵',
    shoulders: '🏋️',
    arms: '💪',
    core: '🔥',
    cardio: '❤️',
};

const categoryLabels: Record<string, string> = {
    chest: 'Pecho',
    back: 'Espalda',
    legs: 'Piernas',
    shoulders: 'Hombros',
    arms: 'Brazos',
    core: 'Core',
    cardio: 'Cardio',
};

export function ExerciseSelector({ onClose }: ExerciseSelectorProps) {
    const { exerciseCatalog, loadCatalog, addExerciseToSession } = useGymStore();
    const { profile } = useUserStore();
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedExercise, setSelectedExercise] = useState<DbGymExercise | null>(null);
    const [sets, setSets] = useState(3);
    const [reps, setReps] = useState(10);
    const [weight, setWeight] = useState<number | ''>('');
    const [duration, setDuration] = useState<number | ''>('');

    useEffect(() => {
        if (exerciseCatalog.length === 0) {
            loadCatalog();
        }
    }, [exerciseCatalog.length, loadCatalog]);

    const filteredExercises = exerciseCatalog.filter((ex) => {
        const matchesCategory = selectedCategory === 'all' || ex.category === selectedCategory;
        const matchesSearch = ex.name.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    const categories = ['all', ...Array.from(new Set(exerciseCatalog.map((ex) => ex.category)))];

    const handleAddExercise = async () => {
        if (!selectedExercise) return;

        await addExerciseToSession(
            selectedExercise,
            sets,
            reps,
            weight !== '' ? Number(weight) : undefined,
            duration !== '' ? Number(duration) : undefined,
            profile.weight || 70
        );

        // Reset form
        setSelectedExercise(null);
        setSets(3);
        setReps(10);
        setWeight('');
        setDuration('');
        onClose();
    };

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-end md:items-center justify-center p-4"
                onClick={onClose}
            >
                <motion.div
                    initial={{ y: '100%', opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: '100%', opacity: 0 }}
                    transition={{ type: 'spring', damping: 25 }}
                    className="glass-card max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Header */}
                    <div className="flex items-center justify-between p-6 border-b border-white/10">
                        <h2 className="text-2xl font-bold">Seleccionar Ejercicio</h2>
                        <button
                            onClick={onClose}
                            className="p-2 rounded-full hover:bg-white/10 transition-colors"
                        >
                            <X size={24} />
                        </button>
                    </div>

                    {!selectedExercise ? (
                        <>
                            {/* Search */}
                            <div className="p-4 border-b border-white/10">
                                <div className="relative">
                                    <Search size={20} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
                                    <input
                                        type="text"
                                        placeholder="Buscar ejercicio..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-primary-400 focus:outline-none"
                                    />
                                </div>
                            </div>

                            {/* Category Filter */}
                            <div className="p-4 border-b border-white/10 overflow-x-auto">
                                <div className="flex gap-2">
                                    {categories.map((cat) => (
                                        <button
                                            key={cat}
                                            onClick={() => setSelectedCategory(cat)}
                                            className={`px-4 py-2 rounded-full whitespace-nowrap transition-all ${selectedCategory === cat
                                                    ? 'bg-purple-500/30 border-2 border-purple-500'
                                                    : 'bg-white/5 border-2 border-transparent'
                                                }`}
                                        >
                                            {cat === 'all' ? '🏋️ Todos' : `${categoryEmojis[cat]} ${categoryLabels[cat]}`}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Exercise List */}
                            <div className="flex-1 overflow-y-auto p-4">
                                <div className="grid gap-3">
                                    {filteredExercises.map((exercise) => (
                                        <motion.button
                                            key={exercise.id}
                                            whileTap={{ scale: 0.98 }}
                                            onClick={() => setSelectedExercise(exercise)}
                                            className="text-left p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all"
                                        >
                                            <div className="flex items-center gap-3">
                                                <span className="text-3xl">{categoryEmojis[exercise.category]}</span>
                                                <div className="flex-1">
                                                    <h4 className="font-bold">{exercise.name}</h4>
                                                    <p className="text-sm opacity-60">{exercise.description}</p>
                                                </div>
                                            </div>
                                        </motion.button>
                                    ))}
                                </div>
                            </div>
                        </>
                    ) : (
                        <>
                            {/* Exercise Details Form */}
                            <div className="flex-1 overflow-y-auto p-6">
                                <div className="text-center mb-6">
                                    <span className="text-6xl mb-3 block">{categoryEmojis[selectedExercise.category]}</span>
                                    <h3 className="text-2xl font-bold mb-2">{selectedExercise.name}</h3>
                                    <p className="text-sm opacity-60">{selectedExercise.description}</p>
                                </div>

                                <div className="v-stack">
                                    {selectedExercise.category !== 'cardio' ? (
                                        <>
                                            {/* Sets */}
                                            <div>
                                                <label className="block text-sm font-bold mb-2">Series</label>
                                                <input
                                                    type="number"
                                                    value={sets}
                                                    onChange={(e) => setSets(Number(e.target.value))}
                                                    min="1"
                                                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-primary-400 focus:outline-none"
                                                />
                                            </div>

                                            {/* Reps */}
                                            <div>
                                                <label className="block text-sm font-bold mb-2">Repeticiones</label>
                                                <input
                                                    type="number"
                                                    value={reps}
                                                    onChange={(e) => setReps(Number(e.target.value))}
                                                    min="1"
                                                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-primary-400 focus:outline-none"
                                                />
                                            </div>

                                            {/* Weight */}
                                            <div>
                                                <label className="block text-sm font-bold mb-2">Peso (kg) - Opcional</label>
                                                <input
                                                    type="number"
                                                    value={weight}
                                                    onChange={(e) => setWeight(e.target.value === '' ? '' : Number(e.target.value))}
                                                    min="0"
                                                    step="0.5"
                                                    placeholder="Sin peso"
                                                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-primary-400 focus:outline-none"
                                                />
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            {/* Duration for cardio */}
                                            <div>
                                                <label className="block text-sm font-bold mb-2">Duración (minutos)</label>
                                                <input
                                                    type="number"
                                                    value={duration}
                                                    onChange={(e) => setDuration(e.target.value === '' ? '' : Number(e.target.value))}
                                                    min="1"
                                                    placeholder="Duración"
                                                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-primary-400 focus:outline-none"
                                                />
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="p-6 border-t border-white/10 flex gap-3">
                                <button
                                    onClick={() => setSelectedExercise(null)}
                                    className="flex-1 py-3 rounded-xl bg-white/5 border border-white/10 font-bold"
                                >
                                    Atrás
                                </button>
                                <button
                                    onClick={handleAddExercise}
                                    className="flex-1 py-3 rounded-xl bg-purple-500/30 border-2 border-purple-500 font-bold flex items-center justify-center gap-2"
                                >
                                    <Plus size={20} />
                                    Agregar
                                </button>
                            </div>
                        </>
                    )}
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
