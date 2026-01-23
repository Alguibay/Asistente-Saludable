'use client';

import { useEffect, useState } from 'react';
import { useUserStore } from '@/stores/useUserStore';
import { supabase } from '@/lib/supabase';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const darkMode = useUserStore((state) => state.preferences.darkMode);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);

        // Initial sync
        useUserStore.getState().syncWithServer();

        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
            if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'USER_UPDATED') {
                useUserStore.getState().syncWithServer();
            }
        });

        return () => subscription.unsubscribe();
    }, []);

    useEffect(() => {
        if (mounted) {
            document.documentElement.setAttribute(
                'data-theme',
                darkMode ? 'dark' : 'light'
            );
        }
    }, [darkMode, mounted]);

    // Prevent flash of wrong theme
    if (!mounted) {
        return <>{children}</>;
    }

    return <>{children}</>;
}
