import { create } from 'zustand';
import { persist } from 'zustand/middleware';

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

    // Actions
    updateProfile: (profile: Partial<UserProfile>) => void;
    setDarkMode: (enabled: boolean) => void;
    setNotifications: (enabled: boolean) => void;
    updateGoals: (goals: Partial<UserGoals>) => void;
    resetUser: () => void;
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
        (set) => ({
            profile: defaultProfile,
            preferences: defaultPreferences,
            goals: defaultGoals,

            updateProfile: (updates) =>
                set((state) => ({
                    profile: { ...state.profile, ...updates, isRegistered: true },
                })),

            setDarkMode: (enabled) =>
                set((state) => ({
                    preferences: { ...state.preferences, darkMode: enabled },
                })),

            setNotifications: (enabled) =>
                set((state) => ({
                    preferences: { ...state.preferences, notifications: enabled },
                })),

            updateGoals: (updates) =>
                set((state) => ({
                    goals: { ...state.goals, ...updates },
                })),

            resetUser: () =>
                set({
                    profile: defaultProfile,
                    preferences: defaultPreferences,
                    goals: defaultGoals,
                }),
        }),
        {
            name: 'asistente-fit-user',
        }
    )
);
