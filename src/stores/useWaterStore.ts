import { create } from 'zustand';
import { persist } from 'zustand/middleware';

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
    addGlass: () => void;
    removeGlass: () => void;
    setGoal: (goal: number) => void;
    getTodayEntry: () => WaterEntry | undefined;
    getProgress: () => number;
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

                    if (existingIndex >= 0) {
                        const updated = [...state.entries];
                        updated[existingIndex] = {
                            ...updated[existingIndex],
                            glasses: updated[existingIndex].glasses + 1,
                            timestamps: [...updated[existingIndex].timestamps, timestamp],
                        };
                        return { entries: updated };
                    } else {
                        const newEntry = createTodayEntry(state.currentGoal);
                        newEntry.glasses = 1;
                        newEntry.timestamps = [timestamp];
                        return { entries: [...state.entries, newEntry] };
                    }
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
                        return { entries: updated };
                    }
                    return state;
                });
            },

            setGoal: (goal: number) => {
                set({ currentGoal: goal });
            },
        }),
        {
            name: 'fit-water-storage',
        }
    )
);
