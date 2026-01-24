import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { mealSync, foodSync } from '@/lib/sync';
import { DbFoodLibrary } from '@/lib/supabase';

export interface MealEntry {
    id: string;
    date: string;
    time: string;
    name: string;
    mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    photoUrl?: string;
    notes?: string;
}

interface MealState {
    entries: MealEntry[];
    dailyGoal: number;
    isSyncing: boolean;
    addMeal: (meal: Omit<MealEntry, 'id' | 'date' | 'time'>) => void;
    removeMeal: (id: string) => void;
    getTodayMeals: () => MealEntry[];
    getTodayCalories: () => number;
    getTodayMacros: () => { protein: number; carbs: number; fat: number };
    analyzePhoto: (photoData: string) => Promise<Partial<MealEntry>>;
    searchLibrary: (query: string) => Promise<DbFoodLibrary[]>;
    getByBarcode: (barcode: string) => Promise<DbFoodLibrary | null>;
    syncWithServer: () => Promise<void>;
}

const getTodayDate = () => new Date().toISOString().split('T')[0];

export const useMealStore = create<MealState>()(
    persist(
        (set, get) => ({
            entries: [],
            dailyGoal: 2000,
            isSyncing: false,

            getTodayMeals: () => {
                const today = getTodayDate();
                return get().entries.filter(e => e.date === today);
            },

            getTodayCalories: () => {
                return get().getTodayMeals().reduce((acc, meal) => acc + meal.calories, 0);
            },

            getTodayMacros: () => {
                const meals = get().getTodayMeals();
                return {
                    protein: meals.reduce((acc, m) => acc + m.protein, 0),
                    carbs: meals.reduce((acc, m) => acc + m.carbs, 0),
                    fat: meals.reduce((acc, m) => acc + m.fat, 0),
                };
            },

            addMeal: (meal) => {
                const newMeal: MealEntry = {
                    ...meal,
                    id: crypto.randomUUID(),
                    date: getTodayDate(),
                    time: new Date().toTimeString().slice(0, 5),
                };
                set((state) => ({ entries: [...state.entries, newMeal] }));

                // Sync with Supabase
                mealSync.addMeal({
                    date: newMeal.date,
                    time: newMeal.time,
                    name: newMeal.name,
                    meal_type: newMeal.mealType,
                    calories: newMeal.calories,
                    protein: newMeal.protein,
                    carbs: newMeal.carbs,
                    fat: newMeal.fat,
                    photo_url: newMeal.photoUrl || null,
                    notes: newMeal.notes || null,
                });
            },

            removeMeal: (id: string) => {
                set((state) => ({
                    entries: state.entries.filter(e => e.id !== id),
                }));

                // Sync with Supabase
                mealSync.deleteMeal(id);
            },

            // Real AI Vision Analysis using Gemini
            analyzePhoto: async (photoData: string): Promise<Partial<MealEntry>> => {
                try {
                    const controller = new AbortController();
                    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30s timeout

                    const response = await fetch('/api/analyze-food', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({ image: photoData }),
                        signal: controller.signal,
                    });

                    clearTimeout(timeoutId);

                    if (!response.ok) {
                        throw new Error('Failed to analyze image');
                    }

                    const data = await response.json();

                    // Return the data mapped to Partial<MealEntry>
                    return {
                        name: data.name,
                        calories: data.calories,
                        protein: data.protein,
                        carbs: data.carbs,
                        fat: data.fat,
                        mealType: data.mealType,
                    };
                } catch (error) {
                    console.error('Error analyzing photo with AI:', error);
                    // Fallback to mock data or rethrow? 
                    // Let's rethrow so the UI can show an error or handle it.
                    // But to be safe for now, if it fails, we might want to return a generic fallback or just empty.
                    // Actually, rethrowing is better so the user knows 'Key Missing' etc.
                    throw error;
                }
            },

            searchLibrary: async (query: string) => {
                return await foodSync.searchFoods(query);
            },

            getByBarcode: async (barcode: string) => {
                return await foodSync.getByBarcode(barcode);
            },

            syncWithServer: async () => {
                set({ isSyncing: true });
                try {
                    const serverMeals = await mealSync.getTodayMeals();
                    if (serverMeals.length > 0) {
                        const today = getTodayDate();
                        set((state) => {
                            // Keep entries from other days, replace today's with server data
                            const otherDays = state.entries.filter(e => e.date !== today);
                            const todayEntries: MealEntry[] = serverMeals.map(m => ({
                                id: m.id,
                                date: m.date,
                                time: m.time,
                                name: m.name,
                                mealType: m.meal_type,
                                calories: m.calories,
                                protein: m.protein,
                                carbs: m.carbs,
                                fat: m.fat,
                                photoUrl: m.photo_url || undefined,
                                notes: m.notes || undefined,
                            }));

                            return { entries: [...otherDays, ...todayEntries] };
                        });
                    }
                } catch (error) {
                    console.error('Error syncing meal data:', error);
                } finally {
                    set({ isSyncing: false });
                }
            },
        }),
        {
            name: 'fit-meal-storage',
        }
    )
);
