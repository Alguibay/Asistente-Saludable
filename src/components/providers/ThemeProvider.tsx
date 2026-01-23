'use client';

import { useEffect, useState } from 'react';
import { useUserStore } from '@/stores/useUserStore';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const darkMode = useUserStore((state) => state.preferences.darkMode);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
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
