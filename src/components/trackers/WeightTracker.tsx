'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Scale, TrendingDown, TrendingUp, Plus, X } from 'lucide-react';
import { useWeightStore } from '@/stores/useWeightStore';

export function WeightTracker() {
    const { getTodayEntry, addEntry, getWeightChange } = useWeightStore();
    const [showModal, setShowModal] = useState(false);
    const [weight, setWeight] = useState('');
    const [notes, setNotes] = useState('');
    const [todayEntry, setTodayEntry] = useState(getTodayEntry());
    const [weightChange, setWeightChange] = useState(getWeightChange());

    useEffect(() => {
        setTodayEntry(getTodayEntry());
        setWeightChange(getWeightChange());
    }, [getTodayEntry, getWeightChange]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!weight) return;

        await addEntry(parseFloat(weight), notes || undefined);
        setTodayEntry(getTodayEntry());
        setWeightChange(getWeightChange());
        setWeight('');
        setNotes('');
        setShowModal(false);
    };

    return (
        <>
            <Link href="/weight">
                <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="glass-card cursor-pointer"
                >
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <div className="p-3 rounded-2xl bg-purple-500/20">
                                <Scale size={24} className="text-purple-400" />
                            </div>
                            <div>
                                <h3 className="font-bold text-lg">Peso</h3>
                                <p className="text-xs opacity-60">Control diario</p>
                            </div>
                        </div>
                        {!todayEntry && (
                            <motion.button
                                whileTap={{ scale: 0.9 }}
                                onClick={(e) => {
                                    e.preventDefault();
                                    setShowModal(true);
                                }}
                                className="p-2 rounded-xl bg-purple-500/20 border border-purple-500/30"
                            >
                                <Plus size={20} className="text-purple-400" />
                            </motion.button>
                        )}
                    </div>

                    {todayEntry ? (
                        <div className="space-y-3">
                            <div className="flex items-baseline gap-2">
                                <span className="text-4xl font-bold text-purple-400">
                                    {todayEntry.weight_kg}
                                </span>
                                <span className="text-lg opacity-60">kg</span>
                            </div>

                            {weightChange && (
                                <div className="flex items-center gap-2 text-sm">
                                    {weightChange.change < 0 ? (
                                        <>
                                            <TrendingDown size={16} className="text-green-400" />
                                            <span className="text-green-400 font-bold">
                                                {Math.abs(weightChange.change).toFixed(1)} kg
                                            </span>
                                        </>
                                    ) : weightChange.change > 0 ? (
                                        <>
                                            <TrendingUp size={16} className="text-red-400" />
                                            <span className="text-red-400 font-bold">
                                                +{weightChange.change.toFixed(1)} kg
                                            </span>
                                        </>
                                    ) : (
                                        <span className="opacity-60">Sin cambios</span>
                                    )}
                                    <span className="opacity-60">esta semana</span>
                                </div>
                            )}

                            {todayEntry.notes && (
                                <p className="text-sm opacity-60 italic">{todayEntry.notes}</p>
                            )}
                        </div>
                    ) : (
                        <div className="text-center py-4">
                            <p className="text-sm opacity-60">Registra tu peso de hoy</p>
                        </div>
                    )}
                </motion.div>
            </Link>

            {/* Modal para agregar peso */}
            <AnimatePresence>
                {showModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                        onClick={() => setShowModal(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="glass-card max-w-md w-full"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-2xl font-bold">Registrar Peso</h2>
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="p-2 rounded-full hover:bg-white/10"
                                >
                                    <X size={24} />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-bold mb-2">
                                        Peso (kg)
                                    </label>
                                    <input
                                        type="number"
                                        step="0.1"
                                        value={weight}
                                        onChange={(e) => setWeight(e.target.value)}
                                        placeholder="70.5"
                                        className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-purple-400 focus:outline-none text-2xl font-bold"
                                        autoFocus
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-bold mb-2">
                                        Notas (opcional)
                                    </label>
                                    <textarea
                                        value={notes}
                                        onChange={(e) => setNotes(e.target.value)}
                                        placeholder="Ej: Después del desayuno"
                                        className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-purple-400 focus:outline-none resize-none"
                                        rows={3}
                                    />
                                </div>

                                <button
                                    type="submit"
                                    className="w-full py-3 rounded-xl bg-purple-500/30 border-2 border-purple-500 font-bold hover:bg-purple-500/40 transition-colors"
                                >
                                    Guardar
                                </button>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
