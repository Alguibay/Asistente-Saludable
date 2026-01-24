'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { useUserStore } from '@/stores/useUserStore';
import { useRouter } from 'next/navigation';
import { LogIn, Github, Chrome, ArrowRight, ShieldCheck, Zap } from 'lucide-react';
import { APP_VERSION } from '@/lib/version';

export default function LoginPage() {
    const [isLoading, setIsLoading] = useState(false);
    const { profile } = useUserStore();
    const router = useRouter();

    // If already logged in (has email and isRegistered), redirect to home
    useEffect(() => {
        if (profile.isRegistered && profile.email && !profile.email.startsWith('device:')) {
            router.push('/');
        }
    }, [profile, router]);

    const handleGoogleLogin = async () => {
        setIsLoading(true);
        try {
            // Get the current origin
            // On Netlify, this should be the https URL
            let origin = typeof window !== 'undefined' ? window.location.origin : '';

            // Force HTTPS if not localhost (Netlify sometimes reports http internally or proxies)
            if (origin && !origin.includes('localhost') && !origin.startsWith('https')) {
                origin = origin.replace('http:', 'https:');
            }

            const callbackUrl = `${origin}/auth/callback`;

            console.log('🔐 Initiating Google Login');
            console.log('📍 Redirect URL:', callbackUrl);

            const { error } = await supabase.auth.signInWithOAuth({
                provider: 'google',
                options: {
                    redirectTo: callbackUrl,
                    queryParams: {
                        access_type: 'offline',
                        prompt: 'consent',
                    },
                },
            });
            if (error) throw error;
        } catch (error) {
            console.error('Error logging in with Google:', error);
            alert('Error al iniciar sesión con Google');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="container min-h-screen flex flex-col items-center justify-center py-12 px-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-md"
            >
                {/* Logo & Header */}
                <div className="text-center mb-8">
                    <motion.div
                        initial={{ rotate: -10 }}
                        animate={{ rotate: 0 }}
                        transition={{ type: 'spring', stiffness: 200 }}
                        className="inline-block p-4 rounded-3xl mb-4"
                        style={{
                            background: 'linear-gradient(135deg, var(--primary-500), var(--primary-600))',
                            boxShadow: '0 10px 25px -5px rgba(16, 185, 129, 0.4)',
                        }}
                    >
                        <Zap size={40} className="text-white fill-white" />
                    </motion.div>
                    <h1 className="text-4xl font-extrabold text-gradient mb-2">Asistente FIT</h1>
                    <p className="text-lg opacity-80" style={{ color: 'var(--dark-600)' }}>
                        Tu transformación comienza aquí.
                    </p>
                </div>

                {/* Login Card */}
                <div className="glass-card p-8 space-y-6 relative overflow-hidden">
                    {/* Background glow */}
                    <div
                        className="absolute -top-24 -right-24 w-48 h-48 rounded-full blur-3xl opacity-20"
                        style={{ background: 'var(--primary-400)' }}
                    />

                    <div className="relative z-10">
                        <h2 className="text-xl font-bold mb-2">Bienvenido</h2>
                        <p className="text-sm mb-6" style={{ color: 'var(--dark-600)' }}>
                            Inicia sesión para sincronizar tus metas, comidas y progreso en todos tus dispositivos.
                        </p>

                        <div className="space-y-4">
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={handleGoogleLogin}
                                disabled={isLoading}
                                className="w-full flex items-center justify-center gap-3 p-4 rounded-2xl font-semibold transition-all"
                                style={{
                                    backgroundColor: 'white',
                                    color: '#1f2937',
                                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                                }}
                            >
                                <Chrome size={20} className="text-red-500" />
                                {isLoading ? 'Conectando...' : 'Continuar con Google'}
                            </motion.button>

                            <div className="relative flex items-center py-2">
                                <div className="flex-grow border-t border-white/10"></div>
                                <span className="flex-shrink mx-4 text-xs uppercase tracking-wider opacity-50">o</span>
                                <div className="flex-grow border-t border-white/10"></div>
                            </div>

                            <button
                                onClick={() => router.push('/')}
                                className="w-full flex items-center justify-center gap-2 p-4 rounded-2xl font-medium transition-colors hover:bg-white/5"
                                style={{ color: 'var(--dark-400)' }}
                            >
                                Continuar como invitado <ArrowRight size={16} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Features list */}
                <div className="mt-8 grid grid-cols-2 gap-4">
                    <div className="flex items-start gap-2 p-3 rounded-2xl glass border-none">
                        <ShieldCheck size={18} style={{ color: 'var(--primary-400)' }} className="mt-0.5" />
                        <div>
                            <p className="text-xs font-bold uppercase tracking-tight opacity-50">Privacidad</p>
                            <p className="text-sm font-medium">Seguridad total</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-2 p-3 rounded-2xl glass border-none">
                        <Zap size={18} style={{ color: 'var(--accent-400)' }} className="mt-0.5" />
                        <div>
                            <p className="text-xs font-bold uppercase tracking-tight opacity-50">Sync</p>
                            <p className="text-sm font-medium">Tiempo real</p>
                        </div>
                    </div>
                </div>

                <p className="mt-8 text-center text-xs opacity-30">
                    v{APP_VERSION}
                </p>
            </motion.div>
        </div>
    );
}
