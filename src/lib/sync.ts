import { supabase, DbUser, DbWaterEntry, DbSleepEntry, DbMealEntry } from './supabase';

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
        const deviceId = getDeviceId();

        // Try to find existing user by device ID stored in email field
        const { data: existing } = await supabase
            .from('users')
            .select('*')
            .eq('email', `device:${deviceId}`)
            .single();

        if (existing) return existing;

        // Create new user
        const { data: newUser, error } = await supabase
            .from('users')
            .insert({
                name: 'Usuario',
                email: `device:${deviceId}`,
                avatar: '👤',
            })
            .select()
            .single();

        if (error) {
            console.error('Error creating user:', error);
            return null;
        }

        return newUser;
    },

    async updateUser(updates: Partial<DbUser>): Promise<DbUser | null> {
        const deviceId = getDeviceId();

        const { data, error } = await supabase
            .from('users')
            .update({ ...updates, updated_at: new Date().toISOString() })
            .eq('email', `device:${deviceId}`)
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
