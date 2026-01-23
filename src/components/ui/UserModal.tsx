'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, User, Mail, Camera } from 'lucide-react';

interface UserModalProps {
    isOpen: boolean;
    onClose: () => void;
    currentName: string;
    currentEmail: string;
    currentAvatar: string;
    onSave: (data: { name: string; email: string; avatar: string }) => void;
}

const avatarOptions = ['👤', '😊', '💪', '🏃', '🧘', '🥗', '💚', '🌟', '🔥', '✨'];

export function UserModal({
    isOpen,
    onClose,
    currentName,
    currentEmail,
    currentAvatar,
    onSave,
}: UserModalProps) {
    const [name, setName] = useState(currentName);
    const [email, setEmail] = useState(currentEmail);
    const [avatar, setAvatar] = useState(currentAvatar);
    const [showAvatarPicker, setShowAvatarPicker] = useState(false);

    const handleSave = () => {
        if (name.trim()) {
            onSave({ name: name.trim(), email: email.trim(), avatar });
            onClose();
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        style={{
                            position: 'fixed',
                            inset: 0,
                            backgroundColor: 'rgba(0, 0, 0, 0.7)',
                            zIndex: 200,
                        }}
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        style={{
                            position: 'fixed',
                            top: '50%',
                            left: '50%',
                            transform: 'translate(-50%, -50%)',
                            width: '90%',
                            maxWidth: '400px',
                            zIndex: 201,
                        }}
                        className="glass-card"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold flex items-center gap-2">
                                <User size={24} style={{ color: 'var(--primary-400)' }} />
                                Tu Perfil
                            </h2>
                            <button
                                onClick={onClose}
                                className="p-2 rounded-full hover:bg-white/10 transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Avatar */}
                        <div className="flex flex-col items-center mb-6">
                            <button
                                onClick={() => setShowAvatarPicker(!showAvatarPicker)}
                                className="relative group"
                            >
                                <div
                                    className="w-24 h-24 rounded-full flex items-center justify-center text-4xl transition-transform group-hover:scale-105"
                                    style={{
                                        background: 'linear-gradient(135deg, var(--primary-500), var(--primary-600))',
                                    }}
                                >
                                    {avatar}
                                </div>
                                <div
                                    className="absolute bottom-0 right-0 p-2 rounded-full"
                                    style={{ backgroundColor: 'var(--dark-700)' }}
                                >
                                    <Camera size={16} />
                                </div>
                            </button>

                            {/* Avatar Picker */}
                            <AnimatePresence>
                                {showAvatarPicker && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="mt-4 flex flex-wrap gap-2 justify-center"
                                    >
                                        {avatarOptions.map((emoji) => (
                                            <button
                                                key={emoji}
                                                onClick={() => {
                                                    setAvatar(emoji);
                                                    setShowAvatarPicker(false);
                                                }}
                                                className="w-12 h-12 rounded-full text-2xl hover:scale-110 transition-transform"
                                                style={{
                                                    backgroundColor:
                                                        avatar === emoji
                                                            ? 'var(--primary-500)'
                                                            : 'var(--dark-700)',
                                                }}
                                            >
                                                {emoji}
                                            </button>
                                        ))}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Form */}
                        <div className="space-y-4">
                            <div>
                                <label
                                    className="block text-sm font-medium mb-2"
                                    style={{ color: 'var(--dark-600)' }}
                                >
                                    Nombre
                                </label>
                                <div className="relative">
                                    <User
                                        size={18}
                                        className="absolute left-3 top-1/2 -translate-y-1/2"
                                        style={{ color: 'var(--dark-600)' }}
                                    />
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="Tu nombre"
                                        className="w-full pl-10 pr-4 py-3 rounded-xl border-none outline-none"
                                        style={{
                                            backgroundColor: 'var(--dark-700)',
                                            color: 'inherit',
                                        }}
                                    />
                                </div>
                            </div>

                            <div>
                                <label
                                    className="block text-sm font-medium mb-2"
                                    style={{ color: 'var(--dark-600)' }}
                                >
                                    Email (opcional)
                                </label>
                                <div className="relative">
                                    <Mail
                                        size={18}
                                        className="absolute left-3 top-1/2 -translate-y-1/2"
                                        style={{ color: 'var(--dark-600)' }}
                                    />
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="tu@email.com"
                                        className="w-full pl-10 pr-4 py-3 rounded-xl border-none outline-none"
                                        style={{
                                            backgroundColor: 'var(--dark-700)',
                                            color: 'inherit',
                                        }}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Save Button */}
                        <button
                            onClick={handleSave}
                            disabled={!name.trim()}
                            className="w-full mt-6 py-3 rounded-xl font-semibold transition-all hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
                            style={{
                                background: 'linear-gradient(135deg, var(--primary-500), var(--primary-600))',
                                color: 'white',
                            }}
                        >
                            Guardar Perfil
                        </button>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
