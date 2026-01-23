import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { waterSync } from '@/lib/sync';

export interface WaterEntry {
    id: string;
    date: string;
    glasses: number;
    goal: number;
    timestamps: string[];
}

interface WaterState {
    entries: WaterEntry[];
    currentGoal: number;
    isSyncing: boolean;
    addGlass: () => void;
    removeGlass: () => void;
    setGoal: (goal: number) => void;
    getTodayEntry: () => WaterEntry | undefined;
    getProgress: () => number;
    syncWithServer: () => Promise<void>;
}

const getTodayDate = () => new Date().toISOString().split('T')[0];

const createTodayEntry = (goal: number): WaterEntry => ({
    id: crypto.randomUUID(),
    date: getTodayDate(),
    glasses: 0,
    goal,
    timestamps: [],
});

export const useWaterStore = create<WaterState>()(
    persist(
        (set, get) => ({
            entries: [],
            currentGoal: 8,
            isSyncing: false,

            getTodayEntry: () => {
                const today = getTodayDate();
                return get().entries.find(e => e.date === today);
            },

            getProgress: () => {
                const entry = get().getTodayEntry();
                if (!entry) return 0;
                return Math.min((entry.glasses / entry.goal) * 100, 100);
            },

            addGlass: () => {
                const today = getTodayDate();
                const timestamp = new Date().toISOString();

                set((state) => {
                    const existingIndex = state.entries.findIndex(e => e.date === today);

                    let newEntries: WaterEntry[];
                    if (existingIndex >= 0) {
                        const updated = [...state.entries];
                        updated[existingIndex] = {
                            ...updated[existingIndex],
                            glasses: updated[existingIndex].glasses + 1,
                            timestamps: [...updated[existingIndex].timestamps, timestamp],
                        };
                        newEntries = updated;
                    } else {
                        const newEntry = createTodayEntry(state.currentGoal);
                        newEntry.glasses = 1;
                        newEntry.timestamps = [timestamp];
                        newEntries = [...state.entries, newEntry];
                    }

                    // Sync with Supabase in background
                    const entry = newEntries.find(e => e.date === today);
                    if (entry) {
                        waterSync.upsertEntry(entry.glasses, entry.goal, entry.timestamps);
                    }

                    return { entries: newEntries };
                });
            },

            removeGlass: () => {
                const today = getTodayDate();

                set((state) => {
                    const existingIndex = state.entries.findIndex(e => e.date === today);

                    if (existingIndex >= 0 && state.entries[existingIndex].glasses > 0) {
                        const updated = [...state.entries];
                        const entry = updated[existingIndex];
                        updated[existingIndex] = {
                            ...entry,
                            glasses: entry.glasses - 1,
                            timestamps: entry.timestamps.slice(0, -1),
                        };

                        // Sync with Supabase in background
                        waterSync.upsertEntry(
                            updated[existingIndex].glasses,
                            updated[existingIndex].goal,
                            updated[existingIndex].timestamps
                        );

                        return { entries: updated };
                    }
                    return state;
                });
            },

            setGoal: (goal: number) => {
                set({ currentGoal: goal });
            },

            syncWithServer: async () => {
                set({ isSyncing: true });
                try {
                    const serverEntry = await waterSync.getTodayEntry();
                    if (serverEntry) {
                        const today = getTodayDate();
                        set((state) => {
                            const existingIndex = state.entries.findIndex(e => e.date === today);
                            const updated = [...state.entries];

                            const localEntry: WaterEntry = {
                                id: serverEntry.id,
                                date: serverEntry.date,
                                glasses: serverEntry.glasses,
                                goal: serverEntry.goal,
                                timestamps: serverEntry.timestamps || [],
                            };

                            if (existingIndex >= 0) {
                                updated[existingIndex] = localEntry;
                            } else {
                                updated.push(localEntry);
                            }

                            return { entries: updated };
                        });
                    }
                } catch (error) {
                    console.error('Error syncing water data:', error);
                } finally {
                    set({ isSyncing: false });
                }
            },
        }),
        {
            name: 'fit-water-storage',
        }
    )
);
