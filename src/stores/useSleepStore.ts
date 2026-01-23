import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { sleepSync } from '@/lib/sync';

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
    isSyncing: boolean;
    toggleSleep: () => void;
    setQuality: (date: string, quality: 1 | 2 | 3 | 4 | 5) => void;
    getTodayEntry: () => SleepEntry | undefined;
    getLastNightSleep: () => SleepEntry | undefined;
    getWeeklyAverage: () => number;
    syncWithServer: () => Promise<void>;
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
            isSyncing: false,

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

                        let newEntries: SleepEntry[];
                        if (existingIndex >= 0) {
                            const updated = [...state.entries];
                            updated[existingIndex] = {
                                ...updated[existingIndex],
                                bedtime: now,
                                isAwake: false,
                            };
                            newEntries = updated;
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
                            newEntries = [...state.entries, newEntry];
                        }

                        // Sync with Supabase
                        const entry = newEntries.find(e => e.date === today);
                        if (entry) {
                            sleepSync.upsertEntry({
                                bedtime: entry.bedtime,
                                is_awake: false,
                                quality: entry.quality,
                            });
                        }

                        return { entries: newEntries, isAwake: false };
                    } else {
                        // Waking up - "Buenos Días"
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

                                // Sync with Supabase
                                sleepSync.upsertEntry({
                                    wake_time: now,
                                    duration,
                                    is_awake: true,
                                });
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

                        // Sync with Supabase
                        sleepSync.upsertEntry({ quality });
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

            syncWithServer: async () => {
                set({ isSyncing: true });
                try {
                    const serverEntry = await sleepSync.getTodayEntry();
                    if (serverEntry) {
                        const today = getTodayDate();
                        set((state) => {
                            const existingIndex = state.entries.findIndex(e => e.date === today);
                            const updated = [...state.entries];

                            const localEntry: SleepEntry = {
                                id: serverEntry.id,
                                date: serverEntry.date,
                                bedtime: serverEntry.bedtime,
                                wakeTime: serverEntry.wake_time,
                                quality: serverEntry.quality as 1 | 2 | 3 | 4 | 5,
                                duration: serverEntry.duration,
                                isAwake: serverEntry.is_awake,
                            };

                            if (existingIndex >= 0) {
                                updated[existingIndex] = localEntry;
                            } else {
                                updated.push(localEntry);
                            }

                            return { entries: updated, isAwake: serverEntry.is_awake };
                        });
                    }
                } catch (error) {
                    console.error('Error syncing sleep data:', error);
                } finally {
                    set({ isSyncing: false });
                }
            },
        }),
        {
            name: 'fit-sleep-storage',
        }
    )
);
