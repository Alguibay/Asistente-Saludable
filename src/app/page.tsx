'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { WaterTracker } from '@/components/trackers/WaterTracker';
import { SleepTracker } from '@/components/trackers/SleepTracker';
import { MealTracker } from '@/components/trackers/MealTracker';
import { ExerciseTracker } from '@/components/trackers/ExerciseTracker';
import { WeightTracker } from '@/components/trackers/WeightTracker';
import { Sparkles, TrendingUp } from 'lucide-react';
import { useUserStore } from '@/stores/useUserStore';
import { OnboardingModal } from '@/components/onboarding/OnboardingModal';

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
    <div className="container v-stack-lg">
      {/* Header */}
      <header>
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <div className="v-stack-sm">
            <h1 className="text-3xl font-extrabold text-gradient tracking-tight">
              Asistente FIT
            </h1>
            <p className="text-sm font-medium" style={{ color: 'var(--dark-600)' }}>
              {mounted ? currentDate : ''}
            </p>
          </div>
          <motion.div
            whileHover={{ rotate: 15, scale: 1.1 }}
            className="p-4 rounded-3xl glass-strong shadow-glow"
          >
            <TrendingUp size={28} style={{ color: 'var(--primary-400)' }} />
          </motion.div>
        </motion.div>
      </header>

      {/* Motivational Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="glass-card relative overflow-hidden flex items-center gap-4"
        style={{
          background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.15), rgba(16, 185, 129, 0.15))',
          borderColor: 'rgba(168, 85, 247, 0.2)',
        }}
      >
        <div className="p-3 rounded-2xl bg-white/10">
          <Sparkles size={32} style={{ color: 'var(--celebrate)' }} />
        </div>
        <p className="text-xl font-bold tracking-tight leading-tight">{message}</p>

        {/* Subtle glow */}
        <div className="absolute -right-8 -bottom-8 w-24 h-24 blur-3xl rounded-full opacity-20 bg-purple-500" />
      </motion.div>

      {/* Trackers Grid */}
      <section className="v-stack">
        <h2 className="text-xs font-bold uppercase tracking-widest opacity-50 ml-1">Tu Seguimiento</h2>
        <div className="v-stack">
          <SleepTracker />
          <WeightTracker />
          <WaterTracker />
          <MealTracker />
          <ExerciseTracker />
        </div>
      </section>

      {/* Stats Summary */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="glass-card p-6"
      >
        <h3 className="text-lg font-bold mb-5 flex items-center gap-2">
          <Sparkles size={18} className="text-primary-400" />
          Resumen de hoy
        </h3>
        <div className="grid grid-cols-4 gap-4 text-center">
          <div className="v-stack-sm p-3 rounded-2xl bg-white/5">
            <span className="text-3xl">💤</span>
            <p className="text-xs font-bold uppercase tracking-tighter" style={{ color: 'var(--dark-600)' }}>Sueño</p>
          </div>
          <div className="v-stack-sm p-3 rounded-2xl bg-white/5">
            <span className="text-3xl">💧</span>
            <p className="text-xs font-bold uppercase tracking-tighter" style={{ color: 'var(--dark-600)' }}>Agua</p>
          </div>
          <div className="v-stack-sm p-3 rounded-2xl bg-white/5">
            <span className="text-3xl">🍽️</span>
            <p className="text-xs font-bold uppercase tracking-tighter" style={{ color: 'var(--dark-600)' }}>Comidas</p>
          </div>
          <div className="v-stack-sm p-3 rounded-2xl bg-white/5">
            <span className="text-3xl">🔥</span>
            <p className="text-xs font-bold uppercase tracking-tighter" style={{ color: 'var(--dark-600)' }}>Ejercicio</p>
          </div>
        </div>
      </motion.div>

      <OnboardingModal />
    </div>
  );
}
