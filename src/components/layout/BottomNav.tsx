'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { Home, Droplets, Moon, UtensilsCrossed, Dumbbell, User } from 'lucide-react';

const navItems = [
    { href: '/', icon: Home, label: 'Inicio' },
    { href: '/water', icon: Droplets, label: 'Agua' },
    { href: '/sleep', icon: Moon, label: 'Sueño' },
    { href: '/meals', icon: UtensilsCrossed, label: 'Comidas' },
    { href: '/exercise', icon: Dumbbell, label: 'Ejercicio' },
    { href: '/profile', icon: User, label: 'Perfil' },
];

export function BottomNav() {
    const pathname = usePathname();

    return (
        <nav className="bottom-nav">
            <div className="flex justify-around items-center max-w-md mx-auto">
                {navItems.map(({ href, icon: Icon, label }) => {
                    const isActive = pathname === href;

                    return (
                        <Link
                            key={href}
                            href={href}
                            className={`nav-item ${isActive ? 'active' : ''}`}
                        >
                            <motion.div
                                whileTap={{ scale: 0.9 }}
                                transition={{ type: 'spring', stiffness: 400 }}
                            >
                                <Icon
                                    size={24}
                                    strokeWidth={isActive ? 2.5 : 2}
                                    className="transition-all duration-200"
                                />
                            </motion.div>
                            <span>{label}</span>
                            {isActive && (
                                <motion.div
                                    layoutId="nav-indicator"
                                    className="absolute -bottom-1 w-1 h-1 rounded-full"
                                    style={{ backgroundColor: 'var(--primary-400)' }}
                                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                                />
                            )}
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
