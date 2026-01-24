import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { weightSync } from '@/lib/sync';
import { DbWeightEntry } from '@/lib/supabase';

interface WeightState {
    entries: DbWeightEntry[];
    isSyncing: boolean;

    // Actions
    addEntry: (weight: number, notes?: string) => Promise<void>;
    getTodayEntry: () => DbWeightEntry | null;
    getWeekEntries: () => DbWeightEntry[];
    getWeightChange: () => { change: number; percentage: number } | null;
    syncWithServer: () => Promise<void>;
}

const getTodayDate = () => new Date().toISOString().split('T')[0];

export const useWeightStore = create<WeightState>()(
    persist(
        (set, get) => ({
            entries: [],
            isSyncing: false,

            addEntry: async (weight: number, notes?: string) => {
                const entry = await weightSync.upsertEntry(weight, notes);
                if (entry) {
                    set((state) => {
                        const today = getTodayDate();
                        const otherDays = state.entries.filter(e => e.date !== today);
                        return { entries: [...otherDays, entry] };
                    });
                }
            },

            getTodayEntry: () => {
                const today = getTodayDate();
                return get().entries.find(e => e.date === today) || null;
            },

            getWeekEntries: () => {
                const weekAgo = new Date();
                weekAgo.setDate(weekAgo.getDate() - 7);
                const weekAgoStr = weekAgo.toISOString().split('T')[0];

                return get().entries
                    .filter(e => e.date >= weekAgoStr)
                    .sort((a, b) => a.date.localeCompare(b.date));
            },

            getWeightChange: () => {
                const entries = get().getWeekEntries();
                if (entries.length < 2) return null;

                const oldest = entries[0];
                const newest = entries[entries.length - 1];
                const change = newest.weight_kg - oldest.weight_kg;
                const percentage = (change / oldest.weight_kg) * 100;

                return { change, percentage };
            },

            syncWithServer: async () => {
                set({ isSyncing: true });
                try {
                    const monthEntries = await weightSync.getMonthEntries();
                    if (monthEntries.length > 0) {
                        set({ entries: monthEntries });
                    }
                } catch (error) {
                    console.error('Error syncing weight data:', error);
                } finally {
                    set({ isSyncing: false });
                }
            },
        }),
        {
            name: 'fit-weight-storage',
        }
    )
);
