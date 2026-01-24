// MET Calculator for Exercise Calories
// MET = Metabolic Equivalent of Task

interface UserProfile {
    weight?: number; // kg
}

/**
 * Calculate MET value based on activity type and speed
 */
export function calculateActivityMET(
    activityType: 'running' | 'walking' | 'cycling',
    speedKmh: number
): number {
    switch (activityType) {
        case 'running':
            // Running MET values based on speed
            if (speedKmh < 6) return 6.0; // Jogging
            if (speedKmh < 8) return 8.3;
            if (speedKmh < 10) return 9.8;
            if (speedKmh < 12) return 11.0;
            if (speedKmh < 14) return 11.5;
            return 12.3;

        case 'walking':
            // User-defined MET values
            // Walking (< 5.0 km/h): 3.5 MET
            // Brisk Walking (5.0 - 6.5 km/h): 4.3 MET
            // Very Fast Walking (> 6.5 km/h): 5.0 MET
            if (speedKmh < 5.0) return 3.5;
            if (speedKmh <= 6.5) return 4.3; // Using <= to cover the range exact boundary
            return 5.0;

        case 'cycling':
            // Cycling MET values based on speed
            if (speedKmh < 10) return 4.0;
            if (speedKmh < 16) return 6.8;
            if (speedKmh < 20) return 8.0;
            if (speedKmh < 24) return 10.0;
            return 12.0;

        default:
            return 3.5; // Default to walking base
    }
}

/**
 * Calculate calories burned for GPS activity
 * Formula: Calories = MET × weight (kg) × time (hours)
 */
export function calculateActivityCalories(
    activityType: 'running' | 'walking' | 'cycling',
    durationSeconds: number,
    distanceMeters: number,
    userWeight: number = 70 // Default 70kg if not provided
): number {
    // Calculate average speed in km/h
    const durationHours = durationSeconds / 3600;
    const distanceKm = distanceMeters / 1000;
    const avgSpeedKmh = distanceKm / durationHours;

    // Get MET value for this activity and speed
    const met = calculateActivityMET(activityType, avgSpeedKmh);

    // Calculate calories
    const calories = met * userWeight * durationHours;

    return Math.round(calories);
}

/**
 * Calculate calories burned for gym exercise
 * Formula: Calories = MET × weight (kg) × time (hours)
 * For strength training, we estimate time based on sets and reps
 */
export function calculateGymCalories(
    metValue: number,
    userWeight: number = 70,
    durationMinutes?: number,
    sets?: number,
    reps?: number
): number {
    let timeInHours: number;

    if (durationMinutes) {
        // For cardio exercises with explicit duration
        timeInHours = durationMinutes / 60;
    } else if (sets && reps) {
        // For strength exercises, estimate time
        // Assume ~3 seconds per rep + 90 seconds rest between sets
        const timePerSet = (reps * 3) + 90; // seconds
        const totalSeconds = timePerSet * sets;
        timeInHours = totalSeconds / 3600;
    } else {
        // Default to 5 minutes if no info provided
        timeInHours = 5 / 60;
    }

    const calories = metValue * userWeight * timeInHours;
    return Math.round(calories);
}

/**
 * Calculate distance between two GPS coordinates using Haversine formula
 * Returns distance in meters
 */
export function calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
): number {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a =
        Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
        Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distance in meters
}

/**
 * Calculate speed in km/h from distance and time
 */
export function calculateSpeed(distanceMeters: number, durationSeconds: number): number {
    if (durationSeconds === 0) return 0;
    const distanceKm = distanceMeters / 1000;
    const durationHours = durationSeconds / 3600;
    return distanceKm / durationHours;
}
