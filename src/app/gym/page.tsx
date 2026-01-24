'use client';

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Dumbbell } from 'lucide-react';
import { GymTracker } from '@/components/gym/GymTracker';
import { useGymStore } from '@/stores/useGymStore';

export default function GymPage() {
    const { syncWithServer } = useGymStore();

    useEffect(() => {
        syncWithServer();
    }, [syncWithServer]);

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
                            Gimnasio
                        </h1>
                        <p className="text-sm font-medium mt-1" style={{ color: 'var(--dark-600)' }}>
                            Registro de entrenamiento
                        </p>
                    </div>
                    <motion.div
                        whileHover={{ rotate: 15, scale: 1.1 }}
                        className="p-4 rounded-3xl glass-strong shadow-glow"
                    >
                        <Dumbbell size={28} style={{ color: 'var(--primary-400)' }} />
                    </motion.div>
                </motion.div>
            </header>

            {/* Gym Tracker */}
            <GymTracker />
        </div>
    );
}
