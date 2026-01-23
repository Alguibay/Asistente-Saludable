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

            // Mock AI Vision Analysis - In production this would call Gemini/OpenAI Vision API
            analyzePhoto: async (photoData: string): Promise<Partial<MealEntry>> => {
                // Simulate AI processing delay
                await new Promise(resolve => setTimeout(resolve, 1500));

                // Mock responses based on common foods
                const mockFoods = [
                    { name: 'Ensalada César', calories: 350, protein: 15, carbs: 20, fat: 25, mealType: 'lunch' as const },
                    { name: 'Pollo a la Plancha', calories: 280, protein: 35, carbs: 5, fat: 12, mealType: 'lunch' as const },
                    { name: 'Avena con Frutas', calories: 320, protein: 10, carbs: 55, fat: 8, mealType: 'breakfast' as const },
                    { name: 'Salmón con Verduras', calories: 420, protein: 38, carbs: 15, fat: 22, mealType: 'dinner' as const },
                    { name: 'Smoothie Verde', calories: 180, protein: 5, carbs: 35, fat: 3, mealType: 'snack' as const },
                    { name: 'Arroz con Pollo', calories: 450, protein: 28, carbs: 55, fat: 12, mealType: 'lunch' as const },
                    { name: 'Huevos Revueltos', calories: 220, protein: 14, carbs: 2, fat: 16, mealType: 'breakfast' as const },
                    { name: 'Pizza Margherita (2 slices)', calories: 540, protein: 22, carbs: 60, fat: 24, mealType: 'dinner' as const },
                ];

                // Return random mock food
                return mockFoods[Math.floor(Math.random() * mockFoods.length)];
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
