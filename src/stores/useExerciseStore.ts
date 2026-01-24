import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { exerciseSync } from '@/lib/sync';
import { DbExerciseActivity } from '@/lib/supabase';
import { calculateActivityCalories, calculateDistance, calculateSpeed } from '@/lib/metCalculator';

export interface GPSCoordinate {
    lat: number;
    lng: number;
    timestamp: string;
}

export interface ActiveTracking {
    activityType: 'running' | 'walking' | 'cycling';
    startTime: Date;
    coordinates: GPSCoordinate[];
    isPaused: boolean;
    pausedDuration: number; // seconds paused
}

interface ExerciseState {
    activities: DbExerciseActivity[];
    activeTracking: ActiveTracking | null;
    isSyncing: boolean;

    // Actions
    startActivity: (activityType: 'running' | 'walking' | 'cycling') => void;
    addCoordinate: (lat: number, lng: number) => void;
    pauseActivity: () => void;
    resumeActivity: () => void;
    stopActivity: (userWeight?: number) => Promise<void>;
    deleteActivity: (id: string) => void;
    getTodayActivities: () => DbExerciseActivity[];
    getTodayCalories: () => number;
    getCurrentStats: () => {
        duration: number;
        distance: number;
        speed: number;
        calories: number;
    };
    syncWithServer: () => Promise<void>;
}

const getTodayDate = () => new Date().toISOString().split('T')[0];

export const useExerciseStore = create<ExerciseState>()(
    persist(
        (set, get) => ({
            activities: [],
            activeTracking: null,
            isSyncing: false,

            startActivity: (activityType) => {
                set({
                    activeTracking: {
                        activityType,
                        startTime: new Date(),
                        coordinates: [],
                        isPaused: false,
                        pausedDuration: 0,
                    },
                });
            },

            addCoordinate: (lat, lng) => {
                const { activeTracking } = get();
                if (!activeTracking || activeTracking.isPaused) return;

                const newCoordinate: GPSCoordinate = {
                    lat,
                    lng,
                    timestamp: new Date().toISOString(),
                };

                set({
                    activeTracking: {
                        ...activeTracking,
                        coordinates: [...activeTracking.coordinates, newCoordinate],
                    },
                });
            },

            pauseActivity: () => {
                const { activeTracking } = get();
                if (!activeTracking) return;

                set({
                    activeTracking: {
                        ...activeTracking,
                        isPaused: true,
                    },
                });
            },

            resumeActivity: () => {
                const { activeTracking } = get();
                if (!activeTracking) return;

                set({
                    activeTracking: {
                        ...activeTracking,
                        isPaused: false,
                    },
                });
            },

            stopActivity: async (userWeight = 70) => {
                const { activeTracking } = get();
                if (!activeTracking) return;

                const endTime = new Date();
                const durationSeconds = Math.floor(
                    (endTime.getTime() - activeTracking.startTime.getTime()) / 1000 -
                    activeTracking.pausedDuration
                );

                // Calculate total distance
                let totalDistance = 0;
                for (let i = 1; i < activeTracking.coordinates.length; i++) {
                    const prev = activeTracking.coordinates[i - 1];
                    const curr = activeTracking.coordinates[i];
                    totalDistance += calculateDistance(prev.lat, prev.lng, curr.lat, curr.lng);
                }

                // Calculate average speed
                const avgSpeed = calculateSpeed(totalDistance, durationSeconds);

                // Calculate calories
                const calories = calculateActivityCalories(
                    activeTracking.activityType,
                    durationSeconds,
                    totalDistance,
                    userWeight
                );

                // Create activity object
                const newActivity: Omit<DbExerciseActivity, 'id' | 'user_id' | 'created_at' | 'updated_at'> = {
                    activity_type: activeTracking.activityType,
                    start_time: activeTracking.startTime.toISOString(),
                    end_time: endTime.toISOString(),
                    duration_seconds: durationSeconds,
                    distance_meters: totalDistance,
                    avg_speed_kmh: avgSpeed,
                    calories_burned: calories,
                    route_coordinates: activeTracking.coordinates,
                    date: getTodayDate(),
                };

                // Save to server
                const savedActivity = await exerciseSync.addActivity(newActivity);

                if (savedActivity) {
                    set((state) => ({
                        activities: [...state.activities, savedActivity],
                        activeTracking: null,
                    }));
                }
            },

            deleteActivity: (id: string) => {
                set((state) => ({
                    activities: state.activities.filter((a) => a.id !== id),
                }));
                exerciseSync.deleteActivity(id);
            },

            getTodayActivities: () => {
                const today = getTodayDate();
                return get().activities.filter((a) => a.date === today);
            },

            getTodayCalories: () => {
                return get()
                    .getTodayActivities()
                    .reduce((sum, activity) => sum + (activity.calories_burned || 0), 0);
            },

            getCurrentStats: () => {
                const { activeTracking } = get();
                if (!activeTracking) {
                    return { duration: 0, distance: 0, speed: 0, calories: 0 };
                }

                const now = new Date();
                const duration = Math.floor(
                    (now.getTime() - activeTracking.startTime.getTime()) / 1000 -
                    activeTracking.pausedDuration
                );

                let distance = 0;
                for (let i = 1; i < activeTracking.coordinates.length; i++) {
                    const prev = activeTracking.coordinates[i - 1];
                    const curr = activeTracking.coordinates[i];
                    distance += calculateDistance(prev.lat, prev.lng, curr.lat, curr.lng);
                }

                const speed = calculateSpeed(distance, duration);
                const calories = calculateActivityCalories(
                    activeTracking.activityType,
                    duration,
                    distance,
                    70 // Default weight, will be updated on stop
                );

                return { duration, distance, speed, calories };
            },

            syncWithServer: async () => {
                set({ isSyncing: true });
                try {
                    const serverActivities = await exerciseSync.getTodayActivities();
                    if (serverActivities.length > 0) {
                        const today = getTodayDate();
                        set((state) => {
                            const otherDays = state.activities.filter((a) => a.date !== today);
                            return { activities: [...otherDays, ...serverActivities] };
                        });
                    }
                } catch (error) {
                    console.error('Error syncing exercise data:', error);
                } finally {
                    set({ isSyncing: false });
                }
            },
        }),
        {
            name: 'fit-exercise-storage',
        }
    )
);
