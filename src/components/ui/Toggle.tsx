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
            className="toggle-button"
            style={{
                width: '48px',
                height: '28px',
                borderRadius: '14px',
                padding: '2px',
                border: 'none',
                cursor: disabled ? 'not-allowed' : 'pointer',
                opacity: disabled ? 0.5 : 1,
                background: enabled
                    ? 'linear-gradient(135deg, var(--primary-500), var(--primary-600))'
                    : 'var(--dark-700)',
                transition: 'background 0.2s ease',
            }}
        >
            <motion.div
                layout
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '12px',
                    backgroundColor: 'white',
                    marginLeft: enabled ? 'auto' : '0',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                }}
            />
        </button>
    );
}
