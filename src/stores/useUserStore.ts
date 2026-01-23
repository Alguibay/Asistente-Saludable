import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { userSync } from '@/lib/sync';

interface UserProfile {
    name: string;
    email: string;
    avatar: string;
    isRegistered: boolean;
}

interface UserPreferences {
    darkMode: boolean;
    notifications: boolean;
}

interface UserGoals {
    dailyCalories: number;
    dailyWaterGlasses: number;
    dailySleepHours: number;
}

interface UserState {
    profile: UserProfile;
    preferences: UserPreferences;
    goals: UserGoals;
    isSyncing: boolean;

    // Actions
    updateProfile: (profile: Partial<UserProfile>) => void;
    setDarkMode: (enabled: boolean) => void;
    setNotifications: (enabled: boolean) => void;
    updateGoals: (goals: Partial<UserGoals>) => void;
    resetUser: () => void;
    syncWithServer: () => Promise<void>;
}

const defaultProfile: UserProfile = {
    name: 'Usuario',
    email: '',
    avatar: '👤',
    isRegistered: false,
};

const defaultPreferences: UserPreferences = {
    darkMode: true,
    notifications: true,
};

const defaultGoals: UserGoals = {
    dailyCalories: 2000,
    dailyWaterGlasses: 8,
    dailySleepHours: 8,
};

export const useUserStore = create<UserState>()(
    persist(
        (set, get) => ({
            profile: defaultProfile,
            preferences: defaultPreferences,
            goals: defaultGoals,
            isSyncing: false,

            updateProfile: (updates) => {
                set((state) => ({
                    profile: { ...state.profile, ...updates, isRegistered: true },
                }));

                // Sync with Supabase in background
                const { profile } = get();
                userSync.updateUser({
                    name: profile.name,
                    avatar: profile.avatar,
                });
            },

            setDarkMode: (enabled) => {
                set((state) => ({
                    preferences: { ...state.preferences, darkMode: enabled },
                }));

                // Sync with Supabase
                userSync.updateUser({ dark_mode: enabled });
            },

            setNotifications: (enabled) => {
                set((state) => ({
                    preferences: { ...state.preferences, notifications: enabled },
                }));

                // Sync with Supabase
                userSync.updateUser({ notifications: enabled });
            },

            updateGoals: (updates) => {
                set((state) => ({
                    goals: { ...state.goals, ...updates },
                }));

                // Sync with Supabase
                const serverUpdates: Record<string, number> = {};
                if (updates.dailyCalories !== undefined) {
                    serverUpdates.daily_calories_goal = updates.dailyCalories;
                }
                if (updates.dailyWaterGlasses !== undefined) {
                    serverUpdates.daily_water_goal = updates.dailyWaterGlasses;
                }
                if (updates.dailySleepHours !== undefined) {
                    serverUpdates.daily_sleep_goal = updates.dailySleepHours;
                }
                userSync.updateUser(serverUpdates as any);
            },

            resetUser: () =>
                set({
                    profile: defaultProfile,
                    preferences: defaultPreferences,
                    goals: defaultGoals,
                }),

            syncWithServer: async () => {
                set({ isSyncing: true });
                try {
                    const serverUser = await userSync.getOrCreateUser();
                    if (serverUser) {
                        set({
                            profile: {
                                name: serverUser.name,
                                email: serverUser.email || '',
                                avatar: serverUser.avatar,
                                isRegistered: serverUser.name !== 'Usuario',
                            },
                            preferences: {
                                darkMode: serverUser.dark_mode,
                                notifications: serverUser.notifications,
                            },
                            goals: {
                                dailyCalories: serverUser.daily_calories_goal,
                                dailyWaterGlasses: serverUser.daily_water_goal,
                                dailySleepHours: serverUser.daily_sleep_goal,
                            },
                        });
                    }
                } catch (error) {
                    console.error('Error syncing user data:', error);
                } finally {
                    set({ isSyncing: false });
                }
            },
        }),
        {
            name: 'asistente-fit-user',
        }
    )
);
