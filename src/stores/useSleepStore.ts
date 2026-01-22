import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface SleepEntry {
    id: string;
    date: string;
    bedtime: string | null;
    wakeTime: string | null;
    quality: 1 | 2 | 3 | 4 | 5;
    duration: number; // minutes
    isAwake: boolean;
}

interface SleepState {
    entries: SleepEntry[];
    dailyGoal: number; // hours
    isAwake: boolean;
    toggleSleep: () => void;
    setQuality: (date: string, quality: 1 | 2 | 3 | 4 | 5) => void;
    getTodayEntry: () => SleepEntry | undefined;
    getLastNightSleep: () => SleepEntry | undefined;
    getWeeklyAverage: () => number;
}

const getTodayDate = () => new Date().toISOString().split('T')[0];
const getYesterdayDate = () => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return d.toISOString().split('T')[0];
};

export const useSleepStore = create<SleepState>()(
    persist(
        (set, get) => ({
            entries: [],
            dailyGoal: 8,
            isAwake: true,

            getTodayEntry: () => {
                const today = getTodayDate();
                return get().entries.find(e => e.date === today);
            },

            getLastNightSleep: () => {
                const yesterday = getYesterdayDate();
                return get().entries.find(e => e.date === yesterday);
            },

            toggleSleep: () => {
                const now = new Date().toISOString();
                const today = getTodayDate();

                set((state) => {
                    if (state.isAwake) {
                        // Going to sleep - "Buenas Noches"
                        const existingIndex = state.entries.findIndex(e => e.date === today);

                        if (existingIndex >= 0) {
                            const updated = [...state.entries];
                            updated[existingIndex] = {
                                ...updated[existingIndex],
                                bedtime: now,
                                isAwake: false,
                            };
                            return { entries: updated, isAwake: false };
                        } else {
                            const newEntry: SleepEntry = {
                                id: crypto.randomUUID(),
                                date: today,
                                bedtime: now,
                                wakeTime: null,
                                quality: 3,
                                duration: 0,
                                isAwake: false,
                            };
                            return { entries: [...state.entries, newEntry], isAwake: false };
                        }
                    } else {
                        // Waking up - "Buenos Días"
                        // Find the most recent entry with bedtime but no wakeTime
                        const entries = [...state.entries];
                        const sleepingIndex = entries.findIndex(e => e.bedtime && !e.wakeTime);

                        if (sleepingIndex >= 0) {
                            const entry = entries[sleepingIndex];
                            if (entry.bedtime) {
                                const bedtime = new Date(entry.bedtime);
                                const wakeTime = new Date(now);
                                const duration = Math.round((wakeTime.getTime() - bedtime.getTime()) / (1000 * 60));

                                entries[sleepingIndex] = {
                                    ...entry,
                                    wakeTime: now,
                                    duration,
                                    isAwake: true,
                                };
                            }
                            return { entries, isAwake: true };
                        }
                        return { isAwake: true };
                    }
                });
            },

            setQuality: (date: string, quality: 1 | 2 | 3 | 4 | 5) => {
                set((state) => {
                    const entries = [...state.entries];
                    const index = entries.findIndex(e => e.date === date);
                    if (index >= 0) {
                        entries[index] = { ...entries[index], quality };
                    }
                    return { entries };
                });
            },

            getWeeklyAverage: () => {
                const entries = get().entries;
                const lastWeek = entries.slice(-7).filter(e => e.duration > 0);
                if (lastWeek.length === 0) return 0;
                const totalMinutes = lastWeek.reduce((acc, e) => acc + e.duration, 0);
                return Math.round(totalMinutes / lastWeek.length / 60 * 10) / 10; // Hours with 1 decimal
            },
        }),
        {
            name: 'fit-sleep-storage',
        }
    )
);
