import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { gymSync } from '@/lib/sync';
import { DbGymExercise, DbGymSession, DbGymSessionExercise } from '@/lib/supabase';
import { calculateGymCalories } from '@/lib/metCalculator';

export interface GymExerciseEntry {
    exerciseId: string;
    exerciseName: string;
    category: string;
    sets: number;
    reps: number;
    weightKg?: number;
    durationMinutes?: number;
    caloriesBurned: number;
}

interface GymState {
    exerciseCatalog: DbGymExercise[];
    currentSession: DbGymSession | null;
    currentExercises: GymExerciseEntry[];
    sessions: DbGymSession[];
    isSyncing: boolean;

    // Actions
    loadCatalog: () => Promise<void>;
    searchExercises: (query: string) => Promise<DbGymExercise[]>;
    startSession: () => Promise<void>;
    addExerciseToSession: (
        exercise: DbGymExercise,
        sets: number,
        reps: number,
        weightKg?: number,
        durationMinutes?: number,
        userWeight?: number
    ) => Promise<void>;
    endSession: () => Promise<void>;
    getTodayCalories: () => number;
    syncWithServer: () => Promise<void>;
}

const getTodayDate = () => new Date().toISOString().split('T')[0];

export const useGymStore = create<GymState>()(
    persist(
        (set, get) => ({
            exerciseCatalog: [],
            currentSession: null,
            currentExercises: [],
            sessions: [],
            isSyncing: false,

            loadCatalog: async () => {
                const catalog = await gymSync.getExerciseCatalog();
                set({ exerciseCatalog: catalog });
            },

            searchExercises: async (query: string) => {
                return await gymSync.searchExercises(query);
            },

            startSession: async () => {
                // Check if there's already an active session
                const existingSession = await gymSync.getTodaySession();

                if (existingSession) {
                    // Load existing session
                    const exercises = await gymSync.getSessionExercises(existingSession.id);
                    const exerciseEntries: GymExerciseEntry[] = exercises.map((e: any) => ({
                        exerciseId: e.exercise_id,
                        exerciseName: e.exercise.name,
                        category: e.exercise.category,
                        sets: e.sets,
                        reps: e.reps,
                        weightKg: e.weight_kg || undefined,
                        durationMinutes: e.duration_minutes || undefined,
                        caloriesBurned: e.calories_burned,
                    }));

                    set({
                        currentSession: existingSession,
                        currentExercises: exerciseEntries,
                    });
                } else {
                    // Create new session
                    const newSession = await gymSync.createSession();
                    if (newSession) {
                        set({
                            currentSession: newSession,
                            currentExercises: [],
                        });
                    }
                }
            },

            addExerciseToSession: async (
                exercise: DbGymExercise,
                sets: number,
                reps: number,
                weightKg?: number,
                durationMinutes?: number,
                userWeight = 70
            ) => {
                const { currentSession } = get();
                if (!currentSession) return;

                // Calculate calories for this exercise
                const calories = calculateGymCalories(
                    exercise.met_value,
                    userWeight,
                    durationMinutes,
                    sets,
                    reps
                );

                // Add to server
                const savedExercise = await gymSync.addExerciseToSession(currentSession.id, {
                    exercise_id: exercise.id,
                    sets,
                    reps,
                    weight_kg: weightKg || null,
                    duration_minutes: durationMinutes || null,
                    calories_burned: calories,
                });

                if (savedExercise) {
                    const newEntry: GymExerciseEntry = {
                        exerciseId: exercise.id,
                        exerciseName: exercise.name,
                        category: exercise.category,
                        sets,
                        reps,
                        weightKg,
                        durationMinutes,
                        caloriesBurned: calories,
                    };

                    set((state) => ({
                        currentExercises: [...state.currentExercises, newEntry],
                    }));
                }
            },

            endSession: async () => {
                const { currentSession, currentExercises } = get();
                if (!currentSession) return;

                // Calculate total calories
                const totalCalories = currentExercises.reduce(
                    (sum, ex) => sum + ex.caloriesBurned,
                    0
                );

                // End session on server
                const endedSession = await gymSync.endSession(currentSession.id, totalCalories);

                if (endedSession) {
                    set((state) => ({
                        sessions: [...state.sessions, endedSession],
                        currentSession: null,
                        currentExercises: [],
                    }));
                }
            },

            getTodayCalories: () => {
                const { currentSession, currentExercises, sessions } = get();
                const today = getTodayDate();

                // If there's an active session, use current exercises
                if (currentSession && currentSession.date === today) {
                    return currentExercises.reduce((sum, ex) => sum + ex.caloriesBurned, 0);
                }

                // Otherwise, sum from completed sessions
                return sessions
                    .filter((s) => s.date === today)
                    .reduce((sum, s) => sum + s.total_calories, 0);
            },

            syncWithServer: async () => {
                set({ isSyncing: true });
                try {
                    // Load catalog if empty
                    const { exerciseCatalog } = get();
                    if (exerciseCatalog.length === 0) {
                        await get().loadCatalog();
                    }

                    // Check for active session
                    const activeSession = await gymSync.getTodaySession();
                    if (activeSession) {
                        const exercises = await gymSync.getSessionExercises(activeSession.id);
                        const exerciseEntries: GymExerciseEntry[] = exercises.map((e: any) => ({
                            exerciseId: e.exercise_id,
                            exerciseName: e.exercise.name,
                            category: e.exercise.category,
                            sets: e.sets,
                            reps: e.reps,
                            weightKg: e.weight_kg || undefined,
                            durationMinutes: e.duration_minutes || undefined,
                            caloriesBurned: e.calories_burned,
                        }));

                        set({
                            currentSession: activeSession,
                            currentExercises: exerciseEntries,
                        });
                    }

                    // Load recent sessions
                    const weekAgo = new Date();
                    weekAgo.setDate(weekAgo.getDate() - 7);
                    const recentSessions = await gymSync.getSessions(
                        weekAgo.toISOString().split('T')[0],
                        new Date().toISOString().split('T')[0]
                    );

                    set({ sessions: recentSessions });
                } catch (error) {
                    console.error('Error syncing gym data:', error);
                } finally {
                    set({ isSyncing: false });
                }
            },
        }),
        {
            name: 'fit-gym-storage',
        }
    )
);
