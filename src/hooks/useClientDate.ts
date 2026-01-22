'use client';

import { useState, useEffect } from 'react';

/**
 * Hook to safely format dates on client-side only to avoid hydration errors
 */
export function useFormattedDate(
    dateInput: string | Date | null,
    options: Intl.DateTimeFormatOptions = {}
): string {
    const [formatted, setFormatted] = useState('');

    useEffect(() => {
        if (!dateInput) {
            setFormatted('');
            return;
        }

        const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;

        try {
            setFormatted(date.toLocaleDateString('es-ES', options));
        } catch {
            setFormatted('');
        }
    }, [dateInput, JSON.stringify(options)]);

    return formatted;
}

/**
 * Hook to check if component is mounted (client-side)
 */
export function useMounted(): boolean {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    return mounted;
}

/**
 * Format a date string to locale time (safe for client rendering after mount)
 */
export function formatTimeClient(isoString: string | null): string {
    if (!isoString) return '--:--';
    try {
        return new Date(isoString).toLocaleTimeString('es-ES', {
            hour: '2-digit',
            minute: '2-digit',
        });
    } catch {
        return '--:--';
    }
}

/**
 * Format a date to short weekday (safe for client rendering after mount)
 */
export function formatWeekdayClient(dateString: string): string {
    try {
        return new Date(dateString).toLocaleDateString('es-ES', { weekday: 'narrow' });
    } catch {
        return '-';
    }
}
