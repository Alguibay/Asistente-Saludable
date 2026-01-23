'use client';

import { motion } from 'framer-motion';
import { Droplets, Plus, Minus } from 'lucide-react';
import { useWaterStore } from '@/stores/useWaterStore';
import { ProgressRing } from '@/components/ui/ProgressRing';

export function WaterTracker() {
    const { addGlass, removeGlass, getTodayEntry, getProgress, currentGoal } = useWaterStore();
    const entry = getTodayEntry();
    const glasses = entry?.glasses ?? 0;
    const progress = getProgress();

    return (
        <motion.div
            className="tracker-card water v-stack"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
        >
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-3 rounded-2xl" style={{ backgroundColor: 'rgba(14, 165, 233, 0.15)' }}>
                        <Droplets size={26} style={{ color: 'var(--water-400)' }} />
                    </div>
                    <div className="v-stack-sm" style={{ gap: '2px' }}>
                        <h3 className="text-xl font-bold tracking-tight">Hidratación</h3>
                        <p className="text-xs font-bold uppercase tracking-widest opacity-40">
                            Meta: {currentGoal} vasos
                        </p>
                    </div>
                </div>
            </div>

            <div className="flex items-center justify-around py-2">
                <motion.button
                    whileTap={{ scale: 0.85 }}
                    onClick={removeGlass}
                    disabled={glasses === 0}
                    className="w-14 h-14 rounded-2xl flex items-center justify-center transition-all bg-white/5 border border-white/10 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed"
                >
                    <Minus size={24} className="text-white/60" />
                </motion.button>

                <ProgressRing
                    progress={progress}
                    size={150}
                    strokeWidth={12}
                    color="var(--water-400)"
                    bgColor="rgba(255,255,255,0.05)"
                >
                    <div className="text-center v-stack-sm" style={{ gap: '0' }}>
                        <motion.span
                            key={glasses}
                            initial={{ scale: 1.5, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="text-5xl font-black tracking-tighter"
                            style={{ color: 'var(--water-300)' }}
                        >
                            {glasses}
                        </motion.span>
                        <p className="text-xs font-bold uppercase tracking-widest opacity-40">
                            Vasos
                        </p>
                    </div>
                </ProgressRing>

                <motion.button
                    whileTap={{ scale: 0.85 }}
                    onClick={addGlass}
                    className="w-14 h-14 rounded-2xl flex items-center justify-center transition-all shadow-lg"
                    style={{
                        background: 'linear-gradient(135deg, var(--water-500), var(--water-600))',
                        boxShadow: '0 8px 20px rgba(14, 165, 233, 0.4)',
                    }}
                >
                    <Plus size={28} color="white" />
                </motion.button>
            </div>

            {progress >= 100 && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center py-3 rounded-2xl border border-green-500/20"
                    style={{ background: 'linear-gradient(to right, rgba(34, 197, 94, 0.1), rgba(34, 197, 94, 0.05))' }}
                >
                    <span className="text-sm font-bold" style={{ color: 'var(--success)' }}>
                        ✨ ¡Súper hidratado! Meta lograda
                    </span>
                </motion.div>
            )}
        </motion.div>
    );
}
