import { supabase, DbUser, DbWaterEntry, DbSleepEntry, DbMealEntry, DbFoodLibrary, DbExerciseActivity, DbGymExercise, DbGymSession, DbGymSessionExercise, DbWeightEntry } from './supabase';

// Get or create a device ID for anonymous users
const getDeviceId = (): string => {
    if (typeof window === 'undefined') return 'server';

    let deviceId = localStorage.getItem('asistente-fit-device-id');
    if (!deviceId) {
        deviceId = crypto.randomUUID();
        localStorage.setItem('asistente-fit-device-id', deviceId);
    }
    return deviceId;
};

// ==================== USER SYNC ====================
export const userSync = {
    async getOrCreateUser(): Promise<DbUser | null> {
        // 1. First check if we have an authenticated Supabase user
        const { data: { session } } = await supabase.auth.getSession();

        if (session?.user) {
            const authUser = session.user;

            // Try to find user in public.users by ID (using the Auth UUID)
            const { data: existing } = await supabase
                .from('users')
                .select('*')
                .eq('id', authUser.id)
                .single();

            if (existing) return existing;

            // Create new record for this authenticated user
            const { data: newUser, error } = await supabase
                .from('users')
                .insert({
                    id: authUser.id,
                    name: authUser.user_metadata?.full_name || 'Usuario',
                    email: authUser.email,
                    avatar: authUser.user_metadata?.avatar_url || '👤',
                })
                .select()
                .single();

            if (error) {
                console.error('Error creating user record:', error);
                return null;
            }

            return newUser;
        }

        // 2. Fallback to device ID for anonymous users
        const deviceId = getDeviceId();

        // Try to find existing anonymous user
        const { data: existingAnon } = await supabase
            .from('users')
            .select('*')
            .eq('email', `device:${deviceId}`)
            .single();

        if (existingAnon) return existingAnon;

        // Create new anonymous user
        const { data: newAnon, error } = await supabase
            .from('users')
            .insert({
                name: 'Usuario',
                email: `device:${deviceId}`,
                avatar: '👤',
            })
            .select()
            .single();

        if (error) {
            console.error('Error creating anonymous user:', error);
            return null;
        }

        return newAnon;
    },

    async updateUser(updates: Partial<DbUser>): Promise<DbUser | null> {
        const user = await this.getOrCreateUser();
        if (!user) return null;

        const { data, error } = await supabase
            .from('users')
            .update({ ...updates, updated_at: new Date().toISOString() })
            .eq('id', user.id)
            .select()
            .single();

        if (error) {
            console.error('Error updating user:', error);
            return null;
        }

        return data;
    },
};

// ==================== WATER SYNC ====================
export const waterSync = {
    async getTodayEntry(): Promise<DbWaterEntry | null> {
        const today = new Date().toISOString().split('T')[0];
        const user = await userSync.getOrCreateUser();
        if (!user) return null;

        const { data } = await supabase
            .from('water_entries')
            .select('*')
            .eq('user_id', user.id)
            .eq('date', today)
            .single();

        return data;
    },

    async upsertEntry(glasses: number, goal: number, timestamps: string[]): Promise<DbWaterEntry | null> {
        const today = new Date().toISOString().split('T')[0];
        const user = await userSync.getOrCreateUser();
        if (!user) return null;

        const { data, error } = await supabase
            .from('water_entries')
            .upsert({
                user_id: user.id,
                date: today,
                glasses,
                goal,
                timestamps,
                updated_at: new Date().toISOString(),
            }, {
                onConflict: 'user_id,date'
            })
            .select()
            .single();

        if (error) {
            console.error('Error upserting water entry:', error);
            return null;
        }

        return data;
    },

    async getWeekEntries(): Promise<DbWaterEntry[]> {
        const user = await userSync.getOrCreateUser();
        if (!user) return [];

        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);

        const { data } = await supabase
            .from('water_entries')
            .select('*')
            .eq('user_id', user.id)
            .gte('date', weekAgo.toISOString().split('T')[0])
            .order('date', { ascending: false });

        return data || [];
    },
};

// ==================== SLEEP SYNC ====================
export const sleepSync = {
    async getTodayEntry(): Promise<DbSleepEntry | null> {
        const today = new Date().toISOString().split('T')[0];
        const user = await userSync.getOrCreateUser();
        if (!user) return null;

        const { data } = await supabase
            .from('sleep_entries')
            .select('*')
            .eq('user_id', user.id)
            .eq('date', today)
            .single();

        return data;
    },

    async upsertEntry(entry: Partial<DbSleepEntry>): Promise<DbSleepEntry | null> {
        const today = new Date().toISOString().split('T')[0];
        const user = await userSync.getOrCreateUser();
        if (!user) return null;

        const { data, error } = await supabase
            .from('sleep_entries')
            .upsert({
                user_id: user.id,
                date: today,
                ...entry,
                updated_at: new Date().toISOString(),
            }, {
                onConflict: 'user_id,date'
            })
            .select()
            .single();

        if (error) {
            console.error('Error upserting sleep entry:', error);
            return null;
        }

        return data;
    },

    async getWeekEntries(): Promise<DbSleepEntry[]> {
        const user = await userSync.getOrCreateUser();
        if (!user) return [];

        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);

        const { data } = await supabase
            .from('sleep_entries')
            .select('*')
            .eq('user_id', user.id)
            .gte('date', weekAgo.toISOString().split('T')[0])
            .order('date', { ascending: false });

        return data || [];
    },
};

// ==================== MEAL SYNC ====================
export const mealSync = {
    async getTodayMeals(): Promise<DbMealEntry[]> {
        const today = new Date().toISOString().split('T')[0];
        const user = await userSync.getOrCreateUser();
        if (!user) return [];

        const { data } = await supabase
            .from('meal_entries')
            .select('*')
            .eq('user_id', user.id)
            .eq('date', today)
            .order('time', { ascending: true });

        return data || [];
    },

    async addMeal(meal: Omit<DbMealEntry, 'id' | 'user_id' | 'created_at' | 'updated_at'>): Promise<DbMealEntry | null> {
        const user = await userSync.getOrCreateUser();
        if (!user) return null;

        const { data, error } = await supabase
            .from('meal_entries')
            .insert({
                user_id: user.id,
                ...meal,
            })
            .select()
            .single();

        if (error) {
            console.error('Error adding meal:', error);
            return null;
        }

        return data;
    },

    async deleteMeal(id: string): Promise<boolean> {
        const { error } = await supabase
            .from('meal_entries')
            .delete()
            .eq('id', id);

        return !error;
    },
};
// ==================== FOOD LIBRARY SYNC ====================
export const foodSync = {
    async searchFoods(query: string): Promise<DbFoodLibrary[]> {
        const { data, error } = await supabase
            .from('food_library')
            .select('*')
            .ilike('name', `%${query}%`)
            .limit(10);

        if (error) {
            console.error('Error searching food library:', error);
            return [];
        }

        return data || [];
    },

    async getByBarcode(barcode: string): Promise<DbFoodLibrary | null> {
        const { data, error } = await supabase
            .from('food_library')
            .select('*')
            .eq('barcode', barcode)
            .single();

        if (error && error.code !== 'PGRST116') {
            console.error('Error fetching food by barcode:', error);
        }

        return data;
    },

    async addToLibrary(food: Omit<DbFoodLibrary, 'id' | 'created_at'>): Promise<DbFoodLibrary | null> {
        const { data, error } = await supabase
            .from('food_library')
            .insert(food)
            .select()
            .single();

        if (error) {
            console.error('Error adding to food library:', error);
            return null;
        }

        return data;
    }
};

// ==================== EXERCISE SYNC ====================
export const exerciseSync = {
    async getTodayActivities(): Promise<DbExerciseActivity[]> {
        const today = new Date().toISOString().split('T')[0];
        const user = await userSync.getOrCreateUser();
        if (!user) return [];

        const { data } = await supabase
            .from('exercise_activities')
            .select('*')
            .eq('user_id', user.id)
            .eq('date', today)
            .order('start_time', { ascending: false });

        return data || [];
    },

    async getActivities(startDate: string, endDate: string): Promise<DbExerciseActivity[]> {
        const user = await userSync.getOrCreateUser();
        if (!user) return [];

        const { data } = await supabase
            .from('exercise_activities')
            .select('*')
            .eq('user_id', user.id)
            .gte('date', startDate)
            .lte('date', endDate)
            .order('start_time', { ascending: false });

        return data || [];
    },

    async addActivity(activity: Omit<DbExerciseActivity, 'id' | 'user_id' | 'created_at' | 'updated_at'>): Promise<DbExerciseActivity | null> {
        const user = await userSync.getOrCreateUser();
        if (!user) return null;

        const { data, error } = await supabase
            .from('exercise_activities')
            .insert({
                user_id: user.id,
                ...activity,
            })
            .select()
            .single();

        if (error) {
            console.error('Error adding exercise activity:', error);
            return null;
        }

        return data;
    },

    async deleteActivity(id: string): Promise<boolean> {
        const { error } = await supabase
            .from('exercise_activities')
            .delete()
            .eq('id', id);

        return !error;
    },

    async getTodayCalories(): Promise<number> {
        const activities = await this.getTodayActivities();
        return activities.reduce((sum, activity) => sum + (activity.calories_burned || 0), 0);
    },
};

// ==================== GYM SYNC ====================
export const gymSync = {
    async getExerciseCatalog(): Promise<DbGymExercise[]> {
        const { data } = await supabase
            .from('gym_exercises')
            .select('*')
            .order('category', { ascending: true })
            .order('name', { ascending: true });

        return data || [];
    },

    async searchExercises(query: string): Promise<DbGymExercise[]> {
        const { data } = await supabase
            .from('gym_exercises')
            .select('*')
            .ilike('name', `%${query}%`)
            .limit(10);

        return data || [];
    },

    async getExercisesByCategory(category: string): Promise<DbGymExercise[]> {
        const { data } = await supabase
            .from('gym_exercises')
            .select('*')
            .eq('category', category)
            .order('name', { ascending: true });

        return data || [];
    },

    async getTodaySession(): Promise<DbGymSession | null> {
        const today = new Date().toISOString().split('T')[0];
        const user = await userSync.getOrCreateUser();
        if (!user) return null;

        const { data } = await supabase
            .from('gym_sessions')
            .select('*')
            .eq('user_id', user.id)
            .eq('date', today)
            .is('end_time', null)
            .single();

        return data;
    },

    async createSession(): Promise<DbGymSession | null> {
        const today = new Date().toISOString().split('T')[0];
        const user = await userSync.getOrCreateUser();
        if (!user) return null;

        const { data, error } = await supabase
            .from('gym_sessions')
            .insert({
                user_id: user.id,
                start_time: new Date().toISOString(),
                date: today,
                total_calories: 0,
            })
            .select()
            .single();

        if (error) {
            console.error('Error creating gym session:', error);
            return null;
        }

        return data;
    },

    async endSession(sessionId: string, totalCalories: number): Promise<DbGymSession | null> {
        const { data, error } = await supabase
            .from('gym_sessions')
            .update({
                end_time: new Date().toISOString(),
                total_calories: totalCalories,
                updated_at: new Date().toISOString(),
            })
            .eq('id', sessionId)
            .select()
            .single();

        if (error) {
            console.error('Error ending gym session:', error);
            return null;
        }

        return data;
    },

    async addExerciseToSession(
        sessionId: string,
        exercise: Omit<DbGymSessionExercise, 'id' | 'session_id' | 'created_at'>
    ): Promise<DbGymSessionExercise | null> {
        const { data, error } = await supabase
            .from('gym_session_exercises')
            .insert({
                session_id: sessionId,
                ...exercise,
            })
            .select()
            .single();

        if (error) {
            console.error('Error adding exercise to session:', error);
            return null;
        }

        return data;
    },

    async getSessionExercises(sessionId: string): Promise<(DbGymSessionExercise & { exercise: DbGymExercise })[]> {
        const { data } = await supabase
            .from('gym_session_exercises')
            .select(`
                *,
                exercise:gym_exercises(*)
            `)
            .eq('session_id', sessionId);

        return data || [];
    },

    async getSessions(startDate: string, endDate: string): Promise<DbGymSession[]> {
        const user = await userSync.getOrCreateUser();
        if (!user) return [];

        const { data } = await supabase
            .from('gym_sessions')
            .select('*')
            .eq('user_id', user.id)
            .gte('date', startDate)
            .lte('date', endDate)
            .order('start_time', { ascending: false });

        return data || [];
    },

    async getTodayCalories(): Promise<number> {
        const today = new Date().toISOString().split('T')[0];
        const user = await userSync.getOrCreateUser();
        if (!user) return 0;

        const { data } = await supabase
            .from('gym_sessions')
            .select('total_calories')
            .eq('user_id', user.id)
            .eq('date', today);

        if (!data || data.length === 0) return 0;
        return data.reduce((sum, session) => sum + session.total_calories, 0);
    },
};

// ==================== WEIGHT SYNC ====================
export const weightSync = {
    async getTodayEntry(): Promise<DbWeightEntry | null> {
        const today = new Date().toISOString().split('T')[0];
        const user = await userSync.getOrCreateUser();
        if (!user) return null;

        const { data } = await supabase
            .from('weight_entries')
            .select('*')
            .eq('user_id', user.id)
            .eq('date', today)
            .single();

        return data;
    },

    async upsertEntry(weight: number, notes?: string): Promise<DbWeightEntry | null> {
        const today = new Date().toISOString().split('T')[0];
        const user = await userSync.getOrCreateUser();
        if (!user) return null;

        const { data, error } = await supabase
            .from('weight_entries')
            .upsert({
                user_id: user.id,
                date: today,
                weight_kg: weight,
                notes: notes || null,
                updated_at: new Date().toISOString(),
            }, {
                onConflict: 'user_id,date'
            })
            .select()
            .single();

        if (error) {
            console.error('Error upserting weight entry:', error);
            return null;
        }

        return data;
    },

    async getWeekEntries(): Promise<DbWeightEntry[]> {
        const user = await userSync.getOrCreateUser();
        if (!user) return [];

        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);

        const { data } = await supabase
            .from('weight_entries')
            .select('*')
            .eq('user_id', user.id)
            .gte('date', weekAgo.toISOString().split('T')[0])
            .order('date', { ascending: false });

        return data || [];
    },

    async getMonthEntries(): Promise<DbWeightEntry[]> {
        const user = await userSync.getOrCreateUser();
        if (!user) return [];

        const monthAgo = new Date();
        monthAgo.setDate(monthAgo.getDate() - 30);

        const { data } = await supabase
            .from('weight_entries')
            .select('*')
            .eq('user_id', user.id)
            .gte('date', monthAgo.toISOString().split('T')[0])
            .order('date', { ascending: true });

        return data || [];
    },
};

