'use client';

import { motion } from 'framer-motion';
import { User, Settings, LogOut, Bell, Moon, Sun, Target, Shield, HelpCircle } from 'lucide-react';

export default function ProfilePage() {
    return (
        <div className="container">
            <header className="mb-6">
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
                className="glass-card flex items-center gap-4 mb-6"
                style={{ borderColor: 'rgba(16, 185, 129, 0.3)' }}
            >
                <div
                    className="w-20 h-20 rounded-full flex items-center justify-center text-3xl"
                    style={{
                        background: 'linear-gradient(135deg, var(--primary-500), var(--primary-600))',
                    }}
                >
                    👤
                </div>
                <div className="flex-1">
                    <h2 className="text-xl font-bold">Usuario Demo</h2>
                    <p className="text-sm" style={{ color: 'var(--dark-600)' }}>
                        usuario@demo.com
                    </p>
                    <button
                        className="mt-2 text-sm font-medium"
                        style={{ color: 'var(--primary-400)' }}
                    >
                        Conectar con Google →
                    </button>
                </div>
            </motion.div>

            {/* Settings Sections */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="space-y-3"
            >
                {/* Goals */}
                <div className="glass-card">
                    <h3 className="font-semibold mb-3 flex items-center gap-2">
                        <Target size={18} style={{ color: 'var(--primary-400)' }} />
                        Metas Personales
                    </h3>
                    <div className="space-y-2">
                        <div className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
                            <span>Calorías diarias</span>
                            <span className="font-bold" style={{ color: 'var(--accent-400)' }}>2000 kcal</span>
                        </div>
                        <div className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
                            <span>Vasos de agua</span>
                            <span className="font-bold" style={{ color: 'var(--water-400)' }}>8 vasos</span>
                        </div>
                        <div className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
                            <span>Horas de sueño</span>
                            <span className="font-bold" style={{ color: 'var(--sleep-400)' }}>8 horas</span>
                        </div>
                    </div>
                </div>

                {/* Preferences */}
                <div className="glass-card">
                    <h3 className="font-semibold mb-3 flex items-center gap-2">
                        <Settings size={18} style={{ color: 'var(--primary-400)' }} />
                        Preferencias
                    </h3>
                    <div className="space-y-2">
                        <div className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
                            <div className="flex items-center gap-3">
                                <Bell size={18} style={{ color: 'var(--dark-600)' }} />
                                <span>Notificaciones</span>
                            </div>
                            <div
                                className="w-12 h-6 rounded-full p-1 cursor-pointer"
                                style={{ backgroundColor: 'var(--primary-500)' }}
                            >
                                <div
                                    className="w-4 h-4 rounded-full bg-white ml-auto"
                                />
                            </div>
                        </div>
                        <div className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
                            <div className="flex items-center gap-3">
                                <Moon size={18} style={{ color: 'var(--dark-600)' }} />
                                <span>Modo oscuro</span>
                            </div>
                            <div
                                className="w-12 h-6 rounded-full p-1 cursor-pointer"
                                style={{ backgroundColor: 'var(--primary-500)' }}
                            >
                                <div
                                    className="w-4 h-4 rounded-full bg-white ml-auto"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Other Options */}
                <div className="glass-card">
                    <div className="space-y-1">
                        <button className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 transition-colors text-left">
                            <Shield size={18} style={{ color: 'var(--dark-600)' }} />
                            <span>Privacidad y seguridad</span>
                        </button>
                        <button className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 transition-colors text-left">
                            <HelpCircle size={18} style={{ color: 'var(--dark-600)' }} />
                            <span>Ayuda y soporte</span>
                        </button>
                        <button className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 transition-colors text-left" style={{ color: 'var(--error)' }}>
                            <LogOut size={18} />
                            <span>Cerrar sesión</span>
                        </button>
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
                    Asistente FIT v1.0.0
                </p>
                <p className="text-xs mt-1" style={{ color: 'var(--dark-700)' }}>
                    Hecho con ❤️ para tu salud
                </p>
            </motion.div>
        </div>
    );
}
