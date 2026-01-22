'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { WaterTracker } from '@/components/trackers/WaterTracker';
import { SleepTracker } from '@/components/trackers/SleepTracker';
import { MealTracker } from '@/components/trackers/MealTracker';
import { Sparkles, TrendingUp } from 'lucide-react';

const motivationalMessages = [
  "¡Hoy es un gran día para cuidarte! 💪",
  "Pequeños pasos, grandes cambios 🌟",
  "Tu cuerpo te agradecerá cada esfuerzo 🙏",
  "¡Sigue así, lo estás haciendo increíble! 🔥",
  "Cada día cuenta en tu transformación ✨",
];

export default function Home() {
  const [mounted, setMounted] = useState(false);
  const [currentDate, setCurrentDate] = useState('');
  const [message, setMessage] = useState(motivationalMessages[0]);

  useEffect(() => {
    setMounted(true);
    const now = new Date();
    setCurrentDate(now.toLocaleDateString('es-ES', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }));
    setMessage(motivationalMessages[now.getDay() % motivationalMessages.length]);
  }, []);

  return (
    <div className="container">
      {/* Header */}
      <header className="mb-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <div>
            <h1 className="text-2xl font-bold text-gradient">
              Asistente FIT
            </h1>
            <p className="text-sm" style={{ color: 'var(--dark-600)' }}>
              {mounted ? currentDate : ''}
            </p>
          </div>
          <motion.div
            whileHover={{ rotate: 15 }}
            className="p-3 rounded-2xl glass"
          >
            <TrendingUp size={24} style={{ color: 'var(--primary-400)' }} />
          </motion.div>
        </motion.div>
      </header>

      {/* Motivational Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="glass-card mb-6 flex items-center gap-3"
        style={{
          background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.2), rgba(16, 185, 129, 0.2))',
          borderColor: 'rgba(168, 85, 247, 0.3)',
        }}
      >
        <Sparkles size={28} style={{ color: 'var(--celebrate)' }} />
        <p className="text-lg font-medium">{message}</p>
      </motion.div>

      {/* Trackers Grid */}
      <div className="space-y-4">
        <SleepTracker />
        <WaterTracker />
        <MealTracker />
      </div>

      {/* Stats Summary */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="mt-6 p-4 glass-card"
      >
        <h3 className="font-semibold mb-3">Resumen de hoy</h3>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div>
            <p className="text-2xl font-bold" style={{ color: 'var(--sleep-400)' }}>
              💤
            </p>
            <p className="text-xs" style={{ color: 'var(--dark-600)' }}>Sueño</p>
          </div>
          <div>
            <p className="text-2xl font-bold" style={{ color: 'var(--water-400)' }}>
              💧
            </p>
            <p className="text-xs" style={{ color: 'var(--dark-600)' }}>Agua</p>
          </div>
          <div>
            <p className="text-2xl font-bold" style={{ color: 'var(--accent-400)' }}>
              🍽️
            </p>
            <p className="text-xs" style={{ color: 'var(--dark-600)' }}>Comidas</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
