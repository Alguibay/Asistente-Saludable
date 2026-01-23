'use client';

import { motion } from 'framer-motion';

interface ToggleProps {
    enabled: boolean;
    onChange: (enabled: boolean) => void;
    disabled?: boolean;
}

export function Toggle({ enabled, onChange, disabled = false }: ToggleProps) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={enabled}
            disabled={disabled}
            onClick={() => onChange(!enabled)}
            className="group relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:cursor-not-allowed disabled:opacity-50"
            style={{
                background: enabled
                    ? 'linear-gradient(135deg, var(--primary-500), var(--primary-600))'
                    : 'var(--dark-800)',
                boxShadow: enabled ? '0 4px 12px rgba(16, 185, 129, 0.3)' : 'inset 0 2px 4px rgba(0,0,0,0.2)',
            }}
        >
            <span className="sr-only">Toggle setting</span>
            <motion.span
                animate={{
                    x: enabled ? 22 : 4,
                }}
                transition={{
                    type: "spring",
                    stiffness: 500,
                    damping: 30
                }}
                className="pointer-events-none block h-5 w-5 rounded-full bg-white shadow-lg ring-0 transition-transform duration-300"
                style={{
                    boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                    background: 'linear-gradient(to bottom, #ffffff, #f0f0f0)'
                }}
            />

            {/* Hover effect */}
            <div className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-10 transition-opacity bg-white" />
        </button>
    );
}
