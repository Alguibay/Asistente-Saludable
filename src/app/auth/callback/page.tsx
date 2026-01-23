'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useUserStore } from '@/stores/useUserStore';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

export default function AuthCallback() {
    const router = useRouter();
    const { syncWithServer } = useUserStore();

    useEffect(() => {
        const handleAuthCallback = async () => {
            const { data, error } = await supabase.auth.getSession();

            if (error) {
                console.error('Error in auth callback:', error.message);
                router.push('/login?error=auth');
                return;
            }

            if (data?.session) {
                // Successfully logged in
                // Sync the user data from Supabase to our store
                await syncWithServer();
                router.push('/');
            } else {
                router.push('/login');
            }
        };

        handleAuthCallback();
    }, [router, syncWithServer]);

    return (
        <div className="container min-h-screen flex flex-col items-center justify-center">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center"
            >
                <div className="relative mb-6">
                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    >
                        <Loader2 size={48} style={{ color: 'var(--primary-400)' }} />
                    </motion.div>
                </div>
                <h2 className="text-xl font-bold mb-2">Sincronizando...</h2>
                <p style={{ color: 'var(--dark-600)' }}>
                    Estamos preparando tu espacio saludable.
                </p>
            </motion.div>
        </div>
    );
}
