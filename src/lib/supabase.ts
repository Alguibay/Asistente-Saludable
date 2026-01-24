import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://fenaeprdneuegqtbrvss.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZlbmFlcHJkbmV1ZWdxdGJydnNzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjkxMjE5ODQsImV4cCI6MjA4NDY5Nzk4NH0.-hjizOF8HTrK3L4XJvS8_eZL7ZeTpERQONcgrLyfYEk';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types
export interface DbUser {
    id: string;
    name: string;
    email: string | null;
    avatar: string;
    dark_mode: boolean;
    notifications: boolean;
    daily_calories_goal: number;
    daily_water_goal: number;
    daily_sleep_goal: number;
    created_at: string;
    updated_at: string;
}

export interface DbWaterEntry {
    id: string;
    user_id: string | null;
    date: string;
    glasses: number;
    goal: number;
    timestamps: string[];
    created_at: string;
    updated_at: string;
}

export interface DbSleepEntry {
    id: string;
    user_id: string | null;
    date: string;
    bedtime: string | null;
    wake_time: string | null;
    quality: number;
    duration: number;
    is_awake: boolean;
    created_at: string;
    updated_at: string;
}

export interface DbMealEntry {
    id: string;
    user_id: string | null;
    date: string;
    time: string;
    name: string;
    meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    photo_url: string | null;
    notes: string | null;
    created_at: string;
    updated_at: string;
}

export interface DbFoodLibrary {
    id: string;
    name: string;
    brand: string | null;
    barcode: string | null;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    serving_size: string | null;
    category: string | null;
    created_at: string;
}

export interface DbExerciseActivity {
    id: string;
    user_id: string;
    activity_type: 'running' | 'walking' | 'cycling';
    start_time: string;
    end_time: string | null;
    duration_seconds: number | null;
    distance_meters: number | null;
    avg_speed_kmh: number | null;
    calories_burned: number | null;
    route_coordinates: Array<{ lat: number; lng: number; timestamp: string }> | null;
    date: string;
    created_at: string;
    updated_at: string;
}

export interface DbGymExercise {
    id: string;
    name: string;
    category: 'chest' | 'back' | 'legs' | 'shoulders' | 'arms' | 'core' | 'cardio';
    met_value: number;
    description: string | null;
    created_at: string;
}

export interface DbGymSession {
    id: string;
    user_id: string;
    start_time: string;
    end_time: string | null;
    total_calories: number;
    date: string;
    notes: string | null;
    created_at: string;
    updated_at: string;
}

export interface DbGymSessionExercise {
    id: string;
    session_id: string;
    exercise_id: string;
    sets: number;
    reps: number;
    weight_kg: number | null;
    duration_minutes: number | null;
    calories_burned: number;
    created_at: string;
}

export interface DbWeightEntry {
    id: string;
    user_id: string;
    date: string;
    weight_kg: number;
    notes: string | null;
    created_at: string;
    updated_at: string;
}


