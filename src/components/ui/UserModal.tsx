import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, User, Mail, Camera, Loader2, Upload } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { compressImage } from '@/lib/imageUtils';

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
    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleSave = () => {
        if (name.trim()) {
            onSave({ name: name.trim(), email: email.trim(), avatar });
            onClose();
        }
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploading(true);
        setShowAvatarPicker(false);

        try {
            // 1. Compress image
            const compressedBlob = await compressImage(file);
            const compressedFile = new File([compressedBlob], 'avatar.jpg', { type: 'image/jpeg' });

            // 2. Upload to Supabase
            const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.jpg`;
            const { data, error } = await supabase.storage
                .from('avatars')
                .upload(fileName, compressedFile, {
                    cacheControl: '3600',
                    upsert: false
                });

            if (error) throw error;

            // 3. Get Public URL
            const { data: { publicUrl } } = supabase.storage
                .from('avatars')
                .getPublicUrl(fileName);

            setAvatar(publicUrl);
        } catch (error) {
            console.error('Error uploading avatar:', error);
            alert('Error al subir la imagen. Asegúrate de que el bucket "avatars" sea público.');
        } finally {
            setIsUploading(false);
        }
    };

    // Helper to check if avatar is an image URL
    const isImageAvatar = (av: string) => av.startsWith('http') || av.startsWith('data:');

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
                            width: 'min(90%, 420px)',
                            zIndex: 201,
                        }}
                        className="glass-card v-stack-lg"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between">
                            <h2 className="text-2xl font-extrabold text-gradient flex items-center gap-3">
                                <User size={28} style={{ color: 'var(--primary-400)' }} />
                                Tu Perfil
                            </h2>
                            <button
                                onClick={onClose}
                                className="p-3 rounded-2xl hover:bg-white/10 transition-all active:scale-95"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Avatar */}
                        <div className="flex flex-col items-center">
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleImageUpload}
                                className="hidden"
                            />

                            <div className="relative group">
                                <button
                                    onClick={() => setShowAvatarPicker(!showAvatarPicker)}
                                    className="p-1 rounded-full bg-white/5 border border-white/10"
                                >
                                    <div
                                        className="w-28 h-28 rounded-full flex items-center justify-center text-5xl transition-transform group-hover:scale-105 duration-300 shadow-lg overflow-hidden relative"
                                        style={{
                                            background: isImageAvatar(avatar) ? 'transparent' : 'linear-gradient(135deg, var(--primary-500), var(--primary-600))',
                                            backgroundColor: isImageAvatar(avatar) ? 'black' : undefined
                                        }}
                                    >
                                        {isUploading ? (
                                            <Loader2 size={32} className="animate-spin text-white" />
                                        ) : isImageAvatar(avatar) ? (
                                            <img src={avatar} alt="Avatar" className="w-full h-full object-cover" />
                                        ) : (
                                            avatar
                                        )}

                                        {/* Overlay when uploading */}
                                        {isUploading && (
                                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                                <Loader2 size={32} className="animate-spin text-white" />
                                            </div>
                                        )}
                                    </div>

                                    <div
                                        className="absolute bottom-1 right-1 p-2.5 rounded-full shadow-lg border border-white/10 cursor-pointer hover:bg-white/20 transition-colors"
                                        style={{ backgroundColor: 'var(--dark-800)' }}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            fileInputRef.current?.click();
                                        }}
                                    >
                                        <Camera size={18} className="text-primary-400" />
                                    </div>
                                </button>
                            </div>

                            {/* Avatar Picker */}
                            <AnimatePresence>
                                {showAvatarPicker && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="mt-6 flex flex-wrap gap-3 justify-center p-4 rounded-3xl bg-white/5 border border-white/10"
                                    >
                                        {/* Option to upload image */}
                                        <button
                                            onClick={() => fileInputRef.current?.click()}
                                            className="w-12 h-12 rounded-2xl flex items-center justify-center hover:scale-110 active:scale-90 transition-all bg-white/10"
                                        >
                                            <Upload size={20} className="text-primary-400" />
                                        </button>

                                        {avatarOptions.map((emoji) => (
                                            <button
                                                key={emoji}
                                                onClick={() => {
                                                    setAvatar(emoji);
                                                    setShowAvatarPicker(false);
                                                }}
                                                className="w-12 h-12 rounded-2xl text-2xl hover:scale-110 active:scale-90 transition-all"
                                                style={{
                                                    backgroundColor:
                                                        avatar === emoji
                                                            ? 'var(--primary-500)'
                                                            : 'rgba(255,255,255,0.05)',
                                                    boxShadow: avatar === emoji ? 'var(--shadow-glow)' : 'none'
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
                        <div className="v-stack">
                            <div className="v-stack-sm">
                                <label
                                    className="block text-xs font-bold uppercase tracking-widest ml-1 opacity-50"
                                >
                                    Nombre completo
                                </label>
                                <div className="relative">
                                    <User
                                        size={20}
                                        className="absolute left-4 top-1/2 -translate-y-1/2"
                                        style={{ color: 'var(--primary-400)' }}
                                    />
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="Tu nombre"
                                        className="w-full pl-12 pr-4 py-4 rounded-2xl border border-white/5 outline-none focus:border-primary-500/50 transition-all font-medium"
                                        style={{
                                            backgroundColor: 'rgba(0,0,0,0.2)',
                                            color: 'inherit',
                                        }}
                                    />
                                </div>
                            </div>

                            <div className="v-stack-sm">
                                <label
                                    className="block text-xs font-bold uppercase tracking-widest ml-1 opacity-50"
                                >
                                    Email de contacto
                                </label>
                                <div className="relative">
                                    <Mail
                                        size={20}
                                        className="absolute left-4 top-1/2 -translate-y-1/2"
                                        style={{ color: 'var(--primary-400)' }}
                                    />
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="tu@email.com"
                                        className="w-full pl-12 pr-4 py-4 rounded-2xl border border-white/5 outline-none focus:border-primary-500/50 transition-all font-medium"
                                        style={{
                                            backgroundColor: 'rgba(0,0,0,0.2)',
                                            color: 'inherit',
                                        }}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Save Button */}
                        <button
                            onClick={handleSave}
                            disabled={!name.trim() || isUploading}
                            className="btn btn-primary w-full mt-2"
                        >
                            {isUploading ? (
                                <span className="flex items-center gap-2 justify-center">
                                    <Loader2 size={18} className="animate-spin" />
                                    Subiendo imagen...
                                </span>
                            ) : (
                                'Guardar Perfil'
                            )}
                        </button>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
