'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Settings, LogOut, Bell, Moon, Sun, Target, Shield, HelpCircle } from 'lucide-react';
import { useUserStore } from '@/stores/useUserStore';
import { Toggle } from '@/components/ui/Toggle';
import { UserModal } from '@/components/ui/UserModal';
import { APP_VERSION } from '@/lib/version';

export default function ProfilePage() {
    const { profile, preferences, goals, updateProfile, setDarkMode, setNotifications } = useUserStore();
    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleSaveProfile = (data: { name: string; email: string; avatar: string }) => {
        updateProfile(data);
    };

    return (
        <div className="container v-stack-lg">
            <header>
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-3"
                >
                    <div className="p-3 rounded-2xl" style={{ backgroundColor: 'rgba(16, 185, 129, 0.2)' }}>
                        <User size={28} style={{ color: 'var(--primary-400)' }} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold">Perfil</h1>
                        <p className="text-sm" style={{ color: 'var(--dark-600)' }}>
                            Configuración y cuenta
                        </p>
                    </div>
                </motion.div>
            </header>

            {/* Profile Card */}
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass-card flex items-center gap-4 cursor-pointer"
                style={{ borderColor: 'rgba(16, 185, 129, 0.3)' }}
                onClick={() => setIsModalOpen(true)}
            >
                <div
                    className="w-20 h-20 rounded-full flex items-center justify-center text-3xl overflow-hidden relative"
                    style={{
                        background: profile.avatar.startsWith('http') || profile.avatar.startsWith('data:')
                            ? 'transparent'
                            : 'linear-gradient(135deg, var(--primary-500), var(--primary-600))',
                        backgroundColor: profile.avatar.startsWith('http') || profile.avatar.startsWith('data:') ? 'black' : undefined
                    }}
                >
                    {profile.avatar.startsWith('http') || profile.avatar.startsWith('data:') ? (
                        <img src={profile.avatar} alt={profile.name} className="w-full h-full object-cover" />
                    ) : (
                        profile.avatar
                    )}
                </div>
                <div className="flex-1">
                    <h2 className="text-xl font-bold">{profile.name}</h2>
                    <p className="text-sm" style={{ color: 'var(--dark-600)' }}>
                        {profile.email || 'Toca para configurar tu perfil'}
                    </p>
                    <button
                        className="mt-2 text-sm font-medium"
                        style={{ color: 'var(--primary-400)' }}
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsModalOpen(true);
                        }}
                    >
                        {profile.isRegistered ? 'Editar perfil →' : 'Configurar perfil →'}
                    </button>
                </div>
            </motion.div>

            {/* Settings Sections */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="v-stack"
            >
                {/* Goals */}
                <div className="glass-card">
                    <h3 className="font-semibold mb-3 flex items-center gap-2">
                        <Target size={18} style={{ color: 'var(--primary-400)' }} />
                        Metas Personales
                    </h3>
                    <div className="v-stack">
                        <div className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
                            <span>Calorías diarias</span>
                            <span className="font-bold" style={{ color: 'var(--accent-400)' }}>{goals.dailyCalories} kcal</span>
                        </div>
                        <div className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
                            <span>Vasos de agua</span>
                            <span className="font-bold" style={{ color: 'var(--water-400)' }}>{goals.dailyWaterGlasses} vasos</span>
                        </div>
                        <div className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
                            <span>Horas de sueño</span>
                            <span className="font-bold" style={{ color: 'var(--sleep-400)' }}>{goals.dailySleepHours} horas</span>
                        </div>
                    </div>
                </div>

                {/* Preferences */}
                <div className="glass-card">
                    <h3 className="font-semibold mb-3 flex items-center gap-2">
                        <Settings size={18} style={{ color: 'var(--primary-400)' }} />
                        Preferencias
                    </h3>
                    <div className="v-stack">
                        <div className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
                            <div className="flex items-center gap-3">
                                <Bell size={18} style={{ color: 'var(--dark-600)' }} />
                                <span>Notificaciones</span>
                            </div>
                            <Toggle
                                enabled={preferences.notifications}
                                onChange={setNotifications}
                            />
                        </div>
                        <div className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
                            <div className="flex items-center gap-3">
                                {preferences.darkMode ? (
                                    <Moon size={18} style={{ color: 'var(--dark-600)' }} />
                                ) : (
                                    <Sun size={18} style={{ color: 'var(--accent-400)' }} />
                                )}
                                <span>Modo oscuro</span>
                            </div>
                            <Toggle
                                enabled={preferences.darkMode}
                                onChange={setDarkMode}
                            />
                        </div>
                    </div>
                </div>

                {/* Other Options */}
                <div className="glass-card">
                    <div className="v-stack-sm">
                        <button className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 transition-colors text-left">
                            <Shield size={18} style={{ color: 'var(--dark-600)' }} />
                            <span>Privacidad y seguridad</span>
                        </button>
                        <button className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 transition-colors text-left">
                            <HelpCircle size={18} style={{ color: 'var(--dark-600)' }} />
                            <span>Ayuda y soporte</span>
                        </button>

                        {profile.isRegistered ? (
                            <button
                                onClick={() => {
                                    if (confirm('¿Estás seguro de que quieres cerrar sesión?')) {
                                        useUserStore.getState().logout();
                                    }
                                }}
                                className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 transition-colors text-left"
                                style={{ color: 'var(--error)' }}
                            >
                                <LogOut size={18} />
                                <span>Cerrar sesión</span>
                            </button>
                        ) : (
                            <button
                                onClick={() => window.location.href = '/login'}
                                className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-white/10 transition-colors text-left font-bold"
                                style={{ color: 'var(--primary-400)' }}
                            >
                                <User size={18} />
                                <span>Iniciar sesión con Google</span>
                            </button>
                        )}
                    </div>
                </div>
            </motion.div>

            {/* App Info */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="mt-6 text-center"
            >
                <p className="text-sm" style={{ color: 'var(--dark-600)' }}>
                    Asistente FIT v{APP_VERSION}
                </p>
                <p className="text-xs mt-1" style={{ color: 'var(--dark-700)' }}>
                    Hecho con ❤️ para tu salud
                </p>
            </motion.div>

            {/* User Modal */}
            <UserModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                currentName={profile.name}
                currentEmail={profile.email}
                currentAvatar={profile.avatar}
                onSave={handleSaveProfile}
            />
        </div>
    );
}
