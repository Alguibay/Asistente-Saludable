'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUserStore } from '@/stores/useUserStore';
import {
    ChevronRight,
    ChevronLeft,
    Dumbbell,
    Scale,
    ArrowUp,
    User,
    Zap,
    Trophy,
    CheckCircle2
} from 'lucide-react';

type Step = 'welcome' | 'gender_age' | 'body' | 'activity' | 'goal' | 'calculating' | 'finished';

export function OnboardingModal() {
    const { hasCompletedOnboarding, completeOnboarding, updateProfile, updateGoals } = useUserStore();
    const [currentStep, setCurrentStep] = useState<Step>('welcome');

    // Form state
    const [gender, setGender] = useState<'male' | 'female' | 'other'>('male');
    const [age, setAge] = useState(25);
    const [weight, setWeight] = useState(70);
    const [height, setHeight] = useState(170);
    const [activity, setActivity] = useState<'sedentary' | 'light' | 'moderate' | 'active' | 'very_active'>('moderate');
    const [goalType, setGoalType] = useState<'lose' | 'maintain' | 'gain'>('maintain');

    if (hasCompletedOnboarding) return null;

    const calculateGoals = () => {
        // Simple Harris-Benedict Formula
        let bmr = 10 * weight + 6.25 * height - 5 * age;
        bmr = gender === 'male' ? bmr + 5 : bmr - 161;

        const activityMultipliers = {
            sedentary: 1.2,
            light: 1.375,
            moderate: 1.55,
            active: 1.725,
            very_active: 1.9
        };

        let tdee = bmr * activityMultipliers[activity];

        // Goal adjustments
        if (goalType === 'lose') tdee -= 500;
        if (goalType === 'gain') tdee += 300;

        const finalCalories = Math.round(tdee);
        const waterGlasses = Math.round(weight * 0.033 / 0.25); // 33ml per kg, 250ml per glass

        return {
            calories: finalCalories,
            water: waterGlasses,
            sleep: 8 // default
        };
    };

    const handleNext = () => {
        const steps: Step[] = ['welcome', 'gender_age', 'body', 'activity', 'goal', 'calculating', 'finished'];
        const currentIndex = steps.indexOf(currentStep);
        if (currentIndex < steps.length - 1) {
            const nextStep = steps[currentIndex + 1];
            setCurrentStep(nextStep);

            if (nextStep === 'calculating') {
                setTimeout(() => {
                    const results = calculateGoals();
                    updateProfile({
                        gender,
                        age,
                        weight,
                        height,
                        activityLevel: activity,
                        goalType
                    });
                    updateGoals({
                        dailyCalories: results.calories,
                        dailyWaterGlasses: results.water,
                        dailySleepHours: results.sleep
                    });
                    setCurrentStep('finished');
                }, 2000);
            }
        }
    };

    const handleBack = () => {
        const steps: Step[] = ['welcome', 'gender_age', 'body', 'activity', 'goal'];
        const currentIndex = steps.indexOf(currentStep);
        if (currentIndex > 0) {
            setCurrentStep(steps[currentIndex - 1]);
        }
    };

    return (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />

            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="glass-card w-full max-w-lg relative overflow-hidden flex flex-col min-h-[500px]"
            >
                <div className="flex-1 p-8 overflow-y-auto">
                    <AnimatePresence mode="wait">
                        {currentStep === 'welcome' && (
                            <motion.div
                                key="welcome"
                                initial={{ x: 20, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                exit={{ x: -20, opacity: 0 }}
                                className="v-stack-lg text-center"
                            >
                                <div className="mx-auto w-24 h-24 rounded-3xl bg-primary-500/20 flex items-center justify-center mb-4">
                                    <Zap size={48} className="text-primary-400" />
                                </div>
                                <h1 className="text-4xl font-black tracking-tight text-gradient">Bienvenido a Asistente FIT</h1>
                                <p className="text-lg opacity-60">Para darte la mejor experiencia, necesitamos conocerte un poco mejor.</p>
                                <button onClick={handleNext} className="btn btn-primary btn-lg mt-8 w-full shadow-glow">
                                    Comenzar Plan Personalizado
                                </button>
                            </motion.div>
                        )}

                        {currentStep === 'gender_age' && (
                            <motion.div key="gender" className="v-stack-lg">
                                <h2 className="text-2xl font-bold flex items-center gap-3">
                                    <User className="text-primary-400" />
                                    Sobre ti
                                </h2>
                                <div className="v-stack">
                                    <label className="text-sm font-bold uppercase tracking-widest opacity-40">Género</label>
                                    <div className="grid grid-cols-3 gap-3">
                                        {(['male', 'female', 'other'] as const).map(g => (
                                            <button
                                                key={g}
                                                onClick={() => setGender(g)}
                                                className={`p-4 rounded-2xl border transition-all ${gender === g ? 'bg-primary-500 border-primary-500 shadow-glow text-white' : 'bg-white/5 border-white/10 opacity-60'}`}
                                            >
                                                {g === 'male' ? '👨' : g === 'female' ? '👩' : '👤'}
                                                <p className="text-xs font-bold mt-2 uppercase">{g === 'male' ? 'Hombre' : g === 'female' ? 'Mujer' : 'Otro'}</p>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="v-stack">
                                    <label className="text-sm font-bold uppercase tracking-widest opacity-40">Edad: {age} años</label>
                                    <input
                                        type="range"
                                        min="15" max="80"
                                        value={age}
                                        onChange={(e) => setAge(parseInt(e.target.value))}
                                        className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-primary-500"
                                    />
                                </div>
                            </motion.div>
                        )}

                        {currentStep === 'body' && (
                            <motion.div key="body" className="v-stack-lg">
                                <h2 className="text-2xl font-bold flex items-center gap-3">
                                    <Scale className="text-primary-400" />
                                    Tus Medidas
                                </h2>
                                <div className="v-stack">
                                    <label className="text-sm font-bold uppercase tracking-widest opacity-40">Peso: {weight} kg</label>
                                    <input
                                        type="range"
                                        min="40" max="150"
                                        value={weight}
                                        onChange={(e) => setWeight(parseInt(e.target.value))}
                                        className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-primary-500"
                                    />
                                </div>
                                <div className="v-stack">
                                    <label className="text-sm font-bold uppercase tracking-widest opacity-40">Altura: {height} cm</label>
                                    <input
                                        type="range"
                                        min="140" max="210"
                                        value={height}
                                        onChange={(e) => setHeight(parseInt(e.target.value))}
                                        className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-primary-500"
                                    />
                                </div>
                            </motion.div>
                        )}

                        {currentStep === 'activity' && (
                            <motion.div key="activity" className="v-stack-lg">
                                <h2 className="text-2xl font-bold flex items-center gap-3">
                                    <Zap className="text-primary-400" />
                                    Nivel de Actividad
                                </h2>
                                <div className="v-stack-sm">
                                    {[
                                        { id: 'sedentary', label: 'Sedentario', desc: 'Poco o nada de ejercicio' },
                                        { id: 'light', label: 'Ligero', desc: '1-3 días a la semana' },
                                        { id: 'moderate', label: 'Moderado', desc: '3-5 días a la semana' },
                                        { id: 'active', label: 'Activo', desc: '6-7 días a la semana' },
                                        { id: 'very_active', label: 'Atleta', desc: 'Entrenamiento muy intenso' },
                                    ].map(a => (
                                        <button
                                            key={a.id}
                                            onClick={() => setActivity(a.id as any)}
                                            className={`p-4 rounded-2xl border flex items-center justify-between transition-all ${activity === a.id ? 'bg-primary-500/20 border-primary-500' : 'bg-white/5 border-white/10'}`}
                                        >
                                            <div className="text-left">
                                                <p className="font-bold">{a.label}</p>
                                                <p className="text-xs opacity-50">{a.desc}</p>
                                            </div>
                                            {activity === a.id && <CheckCircle2 size={24} className="text-primary-400" />}
                                        </button>
                                    ))}
                                </div>
                            </motion.div>
                        )}

                        {currentStep === 'goal' && (
                            <motion.div key="goal" className="v-stack-lg">
                                <h2 className="text-2xl font-bold flex items-center gap-3">
                                    <Trophy className="text-primary-400" />
                                    Tu Objetivo
                                </h2>
                                <div className="grid grid-cols-1 gap-4">
                                    {[
                                        { id: 'lose', label: 'Perder Peso', icon: '🔥', desc: 'Déficit calórico para quemar grasa' },
                                        { id: 'maintain', label: 'Mantener', icon: '⚖️', desc: 'Equilibrio perfecto para salud' },
                                        { id: 'gain', label: 'Ganar Músculo', icon: '💪', desc: 'Excedente ligero para crecimiento' },
                                    ].map(g => (
                                        <button
                                            key={g.id}
                                            onClick={() => setGoalType(g.id as any)}
                                            className={`p-6 rounded-[32px] border text-left flex items-center gap-6 transition-all ${goalType === g.id ? 'bg-primary-500 shadow-glow border-primary-500 text-white' : 'bg-white/5 border-white/10'}`}
                                        >
                                            <span className="text-4xl">{g.icon}</span>
                                            <div>
                                                <p className="font-black text-xl tracking-tight">{g.label}</p>
                                                <p className={`text-sm ${goalType === g.id ? 'text-white/70' : 'opacity-40'}`}>{g.desc}</p>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </motion.div>
                        )}

                        {currentStep === 'calculating' && (
                            <motion.div key="calculating" className="v-stack-lg text-center py-12">
                                <div className="relative mx-auto w-24 h-24">
                                    <div className="absolute inset-0 rounded-full border-4 border-primary-500/20" />
                                    <motion.div
                                        className="absolute inset-0 rounded-full border-4 border-primary-500 border-t-transparent"
                                        animate={{ rotate: 360 }}
                                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                                    />
                                </div>
                                <h2 className="text-2xl font-black mt-6">Calculando tu Plan...</h2>
                                <p className="opacity-60">Analizando tus métricas y objetivos</p>
                            </motion.div>
                        )}

                        {currentStep === 'finished' && (
                            <motion.div key="finished" className="v-stack-lg text-center">
                                <div className="mx-auto w-24 h-24 rounded-full bg-green-500/20 flex items-center justify-center mb-4">
                                    <CheckCircle2 size={56} className="text-green-500" />
                                </div>
                                <h2 className="text-4xl font-black">Plan Listo</h2>
                                <p className="text-lg opacity-60">Hemos ajustado tus metas diarias de calorías, agua y sueño.</p>

                                <div className="grid grid-cols-3 gap-3 my-6">
                                    <div className="p-4 rounded-3xl bg-white/5 border border-white/5">
                                        <p className="text-2xl font-black">{useUserStore.getState().goals.dailyCalories}</p>
                                        <p className="text-[10px] font-bold uppercase tracking-widest opacity-40">kcal</p>
                                    </div>
                                    <div className="p-4 rounded-3xl bg-white/5 border border-white/5">
                                        <p className="text-2xl font-black">{useUserStore.getState().goals.dailyWaterGlasses}</p>
                                        <p className="text-[10px] font-bold uppercase tracking-widest opacity-40">Vasos</p>
                                    </div>
                                    <div className="p-4 rounded-3xl bg-white/5 border border-white/5">
                                        <p className="text-2xl font-black">8h</p>
                                        <p className="text-[10px] font-bold uppercase tracking-widest opacity-40">Sueño</p>
                                    </div>
                                </div>

                                <button onClick={completeOnboarding} className="btn btn-primary btn-lg w-full">
                                    ¡Comenzar ahora!
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Footer buttons for steps */}
                {['gender_age', 'body', 'activity', 'goal'].includes(currentStep) && (
                    <div className="p-6 bg-black/20 flex gap-3">
                        <button onClick={handleBack} className="btn btn-secondary flex-1">
                            <ChevronLeft size={20} />
                            Atrás
                        </button>
                        <button onClick={handleNext} className="btn btn-primary flex-[2]">
                            Siguiente
                            <ChevronRight size={20} />
                        </button>
                    </div>
                )}
            </motion.div>
        </div>
    );
}
