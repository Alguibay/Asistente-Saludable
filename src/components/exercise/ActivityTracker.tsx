'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, Square, MapPin } from 'lucide-react';
import { useExerciseStore } from '@/stores/useExerciseStore';
import { useUserStore } from '@/stores/useUserStore';
import { gpsService } from '@/lib/gpsService';
import { RouteMap } from './RouteMap';

const activityTypes = [
    { type: 'running' as const, label: 'Correr', emoji: '🏃', color: '#10b981' },
    { type: 'walking' as const, label: 'Caminar', emoji: '🚶', color: '#3b82f6' },
    { type: 'cycling' as const, label: 'Bicicleta', emoji: '🚴', color: '#a855f7' },
];

export function ActivityTracker() {
    const { activeTracking, startActivity, addCoordinate, pauseActivity, resumeActivity, stopActivity, getCurrentStats } = useExerciseStore();
    const { profile } = useUserStore();
    const [selectedType, setSelectedType] = useState<'running' | 'walking' | 'cycling'>('running');
    const [stats, setStats] = useState({ duration: 0, distance: 0, speed: 0, calories: 0 });
    const [hasPermission, setHasPermission] = useState(false);
    const [currentLocation, setCurrentLocation] = useState<{ lat: number; lng: number } | null>(null);

    // Get current location on mount
    useEffect(() => {
        const getCurrentLocation = async () => {
            try {
                const position = await gpsService.getCurrentPosition();
                setCurrentLocation({ lat: position.latitude, lng: position.longitude });
                setHasPermission(true);
            } catch (error) {
                console.error('Error getting location:', error);
            }
        };

        getCurrentLocation();
    }, []);

    // Update stats every second when tracking
    useEffect(() => {
        if (!activeTracking || activeTracking.isPaused) return;

        const interval = setInterval(() => {
            const currentStats = getCurrentStats();
            setStats(currentStats);
        }, 1000);

        return () => clearInterval(interval);
    }, [activeTracking, getCurrentStats]);

    // Handle GPS tracking
    useEffect(() => {
        if (!activeTracking || activeTracking.isPaused) {
            gpsService.stopTracking();
            return;
        }

        gpsService.startTracking(
            (position) => {
                addCoordinate(position.latitude, position.longitude);
                setCurrentLocation({ lat: position.latitude, lng: position.longitude });
            },
            (error) => {
                console.error('GPS error:', error);
            }
        );

        return () => {
            gpsService.stopTracking();
        };
    }, [activeTracking, addCoordinate]);

    const handleStart = async () => {
        const permission = await gpsService.requestPermission();
        if (!permission) {
            alert('Se necesita permiso de ubicación para usar esta función');
            return;
        }
        setHasPermission(true);
        startActivity(selectedType);
    };

    const handlePause = () => {
        pauseActivity();
    };

    const handleResume = () => {
        resumeActivity();
    };

    const handleStop = async () => {
        await stopActivity(profile.weight || 70);
        setStats({ duration: 0, distance: 0, speed: 0, calories: 0 });
    };

    const formatDuration = (seconds: number) => {
        const hrs = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;
        if (hrs > 0) {
            return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        }
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const formatDistance = (meters: number) => {
        if (meters < 1000) {
            return `${Math.round(meters)} m`;
        }
        return `${(meters / 1000).toFixed(2)} km`;
    };

    // Prepare coordinates for map preview
    const previewCoordinates = currentLocation
        ? [{ lat: currentLocation.lat, lng: currentLocation.lng, timestamp: new Date().toISOString() }]
        : [];

    return (
        <div className="v-stack">
            {!activeTracking ? (
                <>
                    {/* Map Preview with Current Location */}
                    {currentLocation && (
                        <div className="v-stack">
                            <h3 className="text-sm font-bold uppercase tracking-wider opacity-50 ml-1">
                                Tu Ubicación Actual
                            </h3>
                            <RouteMap
                                coordinates={previewCoordinates}
                                isLive={false}
                                height="200px"
                            />
                        </div>
                    )}

                    {/* Activity Type Selector */}
                    <div className="glass-card">
                        <h3 className="text-lg font-bold mb-4">Tipo de Actividad</h3>
                        <div className="grid grid-cols-3 gap-3">
                            {activityTypes.map((activity) => (
                                <motion.button
                                    key={activity.type}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => setSelectedType(activity.type)}
                                    className={`p-4 rounded-2xl transition-all ${selectedType === activity.type
                                        ? 'bg-white/20 border-2'
                                        : 'bg-white/5 border-2 border-transparent'
                                        }`}
                                    style={{
                                        borderColor: selectedType === activity.type ? activity.color : 'transparent',
                                    }}
                                >
                                    <div className="text-4xl mb-2">{activity.emoji}</div>
                                    <p className="text-sm font-bold">{activity.label}</p>
                                </motion.button>
                            ))}
                        </div>
                    </div>

                    {/* Start Button */}
                    <motion.button
                        whileTap={{ scale: 0.95 }}
                        onClick={handleStart}
                        className="glass-card flex items-center justify-center gap-3 py-6"
                        style={{
                            background: `linear-gradient(135deg, ${activityTypes.find(a => a.type === selectedType)?.color}40, ${activityTypes.find(a => a.type === selectedType)?.color}20)`,
                        }}
                    >
                        <Play size={32} style={{ color: activityTypes.find(a => a.type === selectedType)?.color }} />
                        <span className="text-2xl font-bold">Iniciar Actividad</span>
                    </motion.button>
                </>
            ) : (
                <>
                    {/* Live Stats */}
                    <div className="glass-card">
                        <div className="flex items-center gap-2 mb-4">
                            <MapPin size={20} className="text-primary-400" />
                            <h3 className="text-lg font-bold">Seguimiento Activo</h3>
                            <div className="ml-auto flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                <span className="text-xs text-green-500 font-bold">GPS</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            {/* Duration */}
                            <div className="bg-white/5 p-4 rounded-xl">
                                <p className="text-xs opacity-60 mb-1">Tiempo</p>
                                <p className="text-3xl font-bold">{formatDuration(stats.duration)}</p>
                            </div>

                            {/* Distance */}
                            <div className="bg-white/5 p-4 rounded-xl">
                                <p className="text-xs opacity-60 mb-1">Distancia</p>
                                <p className="text-3xl font-bold">{formatDistance(stats.distance)}</p>
                            </div>

                            {/* Speed */}
                            <div className="bg-white/5 p-4 rounded-xl">
                                <p className="text-xs opacity-60 mb-1">Velocidad</p>
                                <p className="text-2xl font-bold">{stats.speed.toFixed(1)} <span className="text-sm">km/h</span></p>
                            </div>

                            {/* Calories */}
                            <div className="bg-white/5 p-4 rounded-xl">
                                <p className="text-xs opacity-60 mb-1">Calorías</p>
                                <p className="text-2xl font-bold">{stats.calories} <span className="text-sm">kcal</span></p>
                            </div>
                        </div>
                    </div>

                    {/* Live Map */}
                    <RouteMap
                        coordinates={activeTracking.coordinates}
                        isLive={true}
                        height="250px"
                    />

                    {/* Control Buttons */}
                    <div className="grid grid-cols-2 gap-3 mb-4">
                        <motion.button
                            whileTap={{ scale: 0.95 }}
                            onClick={activeTracking.isPaused ? handleResume : handlePause}
                            className="glass-card flex items-center justify-center gap-2 py-4"
                        >
                            {activeTracking.isPaused ? (
                                <>
                                    <Play size={24} className="text-primary-400" />
                                    <span className="font-bold">Reanudar</span>
                                </>
                            ) : (
                                <>
                                    <Pause size={24} className="text-yellow-400" />
                                    <span className="font-bold">Pausar</span>
                                </>
                            )}
                        </motion.button>

                        <motion.button
                            whileTap={{ scale: 0.95 }}
                            onClick={handleStop}
                            className="glass-card flex items-center justify-center gap-2 py-4 bg-red-500/20"
                        >
                            <Square size={24} className="text-red-400" />
                            <span className="font-bold">Detener</span>
                        </motion.button>
                    </div>

                    {/* DEV TOOLS: Simulation */}
                    <div className="p-4 border border-dashed border-white/10 rounded-xl bg-black/20">
                        <p className="text-[10px] uppercase tracking-widest opacity-40 mb-2 text-center">Modo Pruebas</p>
                        <button
                            onClick={() => gpsService.simulateRoute()}
                            className="w-full py-3 bg-blue-500/10 hover:bg-blue-500/20 text-blue-300 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-2"
                        >
                            <span>🧪</span>
                            Simular Caminata (100m + Ruido)
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}
