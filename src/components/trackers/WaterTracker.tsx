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
            className="tracker-card water"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
        >
            <div className="flex items-center gap-3 mb-2">
                <div className="p-2 rounded-xl" style={{ backgroundColor: 'rgba(14, 165, 233, 0.2)' }}>
                    <Droplets size={24} style={{ color: 'var(--water-400)' }} />
                </div>
                <div>
                    <h3 className="text-lg font-semibold">Hidratación</h3>
                    <p className="text-sm" style={{ color: 'var(--dark-600)' }}>
                        Meta: {currentGoal} vasos
                    </p>
                </div>
            </div>

            <div className="flex items-center justify-center gap-6 py-4">
                <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={removeGlass}
                    className="btn btn-circle btn-secondary"
                    disabled={glasses === 0}
                    style={{ opacity: glasses === 0 ? 0.5 : 1 }}
                >
                    <Minus size={24} />
                </motion.button>

                <ProgressRing
                    progress={progress}
                    size={140}
                    strokeWidth={10}
                    color="var(--water-500)"
                >
                    <div className="text-center">
                        <motion.span
                            key={glasses}
                            initial={{ scale: 1.3 }}
                            animate={{ scale: 1 }}
                            className="text-4xl font-bold"
                            style={{ color: 'var(--water-400)' }}
                        >
                            {glasses}
                        </motion.span>
                        <p className="text-sm" style={{ color: 'var(--dark-600)' }}>
                            / {currentGoal}
                        </p>
                    </div>
                </ProgressRing>

                <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={addGlass}
                    className="btn btn-circle"
                    style={{
                        background: 'linear-gradient(135deg, var(--water-500), var(--water-600))',
                        boxShadow: '0 4px 14px rgba(14, 165, 233, 0.4)',
                    }}
                >
                    <Plus size={24} color="white" />
                </motion.button>
            </div>

            {progress >= 100 && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-2 rounded-lg"
                    style={{ backgroundColor: 'rgba(34, 197, 94, 0.2)' }}
                >
                    <span style={{ color: 'var(--success)' }}>
                        🎉 ¡Meta completada!
                    </span>
                </motion.div>
            )}
        </motion.div>
    );
}
