'use client';

import { motion } from 'framer-motion';
import { useExerciseStore } from '@/stores/useExerciseStore';
import { Calendar, MapPin, Zap, Clock } from 'lucide-react';

const activityIcons = {
    running: '🏃',
    walking: '🚶',
    cycling: '🚴',
};

const activityLabels = {
    running: 'Correr',
    walking: 'Caminar',
    cycling: 'Bicicleta',
};

export function ActivityHistory() {
    const { getTodayActivities, deleteActivity } = useExerciseStore();
    const activities = getTodayActivities();

    const formatDuration = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}m ${secs}s`;
    };

    const formatDistance = (meters: number) => {
        if (meters < 1000) {
            return `${Math.round(meters)} m`;
        }
        return `${(meters / 1000).toFixed(2)} km`;
    };

    const formatTime = (isoString: string) => {
        const date = new Date(isoString);
        return date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    };

    if (activities.length === 0) {
        return (
            <div className="glass-card text-center py-12">
                <div className="text-6xl mb-4">🏃‍♂️</div>
                <p className="text-lg font-bold mb-2">Sin actividades hoy</p>
                <p className="text-sm opacity-60">Comienza tu primera actividad para verla aquí</p>
            </div>
        );
    }

    return (
        <div className="v-stack">
            <h3 className="text-lg font-bold mb-2">Actividades de Hoy</h3>
            {activities.map((activity, index) => (
                <motion.div
                    key={activity.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="glass-card"
                >
                    <div className="flex items-start gap-4">
                        {/* Activity Icon */}
                        <div className="text-5xl">{activityIcons[activity.activity_type]}</div>

                        {/* Activity Details */}
                        <div className="flex-1">
                            <div className="flex items-center justify-between mb-3">
                                <h4 className="text-lg font-bold">{activityLabels[activity.activity_type]}</h4>
                                <span className="text-sm opacity-60">{formatTime(activity.start_time)}</span>
                            </div>

                            {/* Stats Grid */}
                            <div className="grid grid-cols-2 gap-3">
                                <div className="flex items-center gap-2 bg-white/5 p-2 rounded-lg">
                                    <MapPin size={16} className="text-primary-400" />
                                    <div>
                                        <p className="text-xs opacity-60">Distancia</p>
                                        <p className="text-sm font-bold">{formatDistance(activity.distance_meters || 0)}</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 bg-white/5 p-2 rounded-lg">
                                    <Clock size={16} className="text-blue-400" />
                                    <div>
                                        <p className="text-xs opacity-60">Duración</p>
                                        <p className="text-sm font-bold">{formatDuration(activity.duration_seconds || 0)}</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 bg-white/5 p-2 rounded-lg">
                                    <Zap size={16} className="text-yellow-400" />
                                    <div>
                                        <p className="text-xs opacity-60">Velocidad</p>
                                        <p className="text-sm font-bold">{(activity.avg_speed_kmh || 0).toFixed(1)} km/h</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 bg-white/5 p-2 rounded-lg">
                                    <span className="text-lg">🔥</span>
                                    <div>
                                        <p className="text-xs opacity-60">Calorías</p>
                                        <p className="text-sm font-bold">{activity.calories_burned || 0} kcal</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>
            ))}
        </div>
    );
}
