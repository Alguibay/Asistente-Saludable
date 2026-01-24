// GPS Service for tracking user location during exercise
// Uses Geolocation API with high accuracy + Jitter Reduction Filters
import { calculateDistance } from './metCalculator';

export interface GPSPosition {
    latitude: number;
    longitude: number;
    accuracy: number;
    timestamp: number;
    speed?: number | null;
    heading?: number | null;
}

export interface GPSError {
    code: number;
    message: string;
}

class GPSService {
    private watchId: number | null = null;
    private wakeLock: any = null;
    private onPositionCallback: ((position: GPSPosition) => void) | null = null;
    private onErrorCallback: ((error: GPSError) => void) | null = null;

    // Filters state
    private lastValidPosition: GPSPosition | null = null;
    private recentPositions: GPSPosition[] = [];

    // Configuration Constants
    private readonly MIN_ACCURACY_METERS = 20; // Discard points with accuracy > 20m
    private readonly MIN_DISTANCE_METERS = 5;  // Ignore displacement < 5m
    private readonly SMOOTHING_WINDOW_SIZE = 5; // Window for Moving Average

    /**
     * Request location permissions
     */
    async requestPermission(): Promise<boolean> {
        if (!('geolocation' in navigator)) {
            console.error('Geolocation not supported');
            return false;
        }

        try {
            // Try to get current position to trigger permission request
            await new Promise<GeolocationPosition>((resolve, reject) => {
                navigator.geolocation.getCurrentPosition(resolve, reject, {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 0,
                });
            });
            return true;
        } catch (error) {
            console.error('Permission denied:', error);
            return false;
        }
    }

    /**
     * Start watching position with applied filters
     */
    startTracking(
        onPosition: (position: GPSPosition) => void,
        onError?: (error: GPSError) => void
    ): boolean {
        this.onPositionCallback = onPosition;
        this.onErrorCallback = onError || null;

        if (!('geolocation' in navigator)) {
            console.error('Geolocation not supported');
            return false;
        }

        // Reset filter state on start
        this.resetFilters();

        // Request wake lock to keep screen on
        this.requestWakeLock();

        this.watchId = navigator.geolocation.watchPosition(
            (position) => {
                const rawPosition: GPSPosition = {
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude,
                    accuracy: position.coords.accuracy,
                    timestamp: position.timestamp,
                    speed: position.coords.speed,
                    heading: position.coords.heading
                };

                this.processAndEmit(rawPosition);
            },
            (error) => {
                const gpsError: GPSError = {
                    code: error.code,
                    message: error.message,
                };
                if (this.onErrorCallback) this.onErrorCallback(gpsError);
            },
            {
                enableHighAccuracy: true,
                timeout: 5000,
                maximumAge: 0,
            }
        );

        return true;
    }

    /**
     * Pipeline processing for GPS coordinates
     * 1. Accuracy Filter
     * 2. Smoothing (Moving Average)
     * 3. Distance Threshold
     */
    private processPosition(rawPosition: GPSPosition): GPSPosition | null {
        // 1. Horizontal Accuracy Filter
        if (rawPosition.accuracy > this.MIN_ACCURACY_METERS) {
            console.debug(`GPS: Discarded point due to low accuracy (${rawPosition.accuracy}m)`);
            return null;
        }

        // 2. Add to smoothing buffer
        this.recentPositions.push(rawPosition);
        if (this.recentPositions.length > this.SMOOTHING_WINDOW_SIZE) {
            this.recentPositions.shift();
        }

        // Calculate smoothed coordinates (Simple Moving Average)
        // Note: For lat/lng around the world, this is a rough approximation but fine for small local distances.
        const smoothedPosition = this.calculateMovingAverage(this.recentPositions);

        // Inherit timestamp/speed/etc from newest raw point, but use smoothed lat/lng
        const resultPosition: GPSPosition = {
            ...rawPosition,
            latitude: smoothedPosition.latitude,
            longitude: smoothedPosition.longitude
        };

        // 3. Distance Threshold Filter
        if (!this.lastValidPosition) {
            // First valid point
            this.lastValidPosition = resultPosition;
            return resultPosition;
        }

        const distance = calculateDistance(
            this.lastValidPosition.latitude,
            this.lastValidPosition.longitude,
            resultPosition.latitude,
            resultPosition.longitude
        );

        if (distance >= this.MIN_DISTANCE_METERS) {
            this.lastValidPosition = resultPosition;
            return resultPosition;
        } else {
            // User hasn't moved enough, ignore this update for tracking purposes
            // We could optionally return it if we want to show 'live' position,
            // but for tracking distance accurately, we discard/hold.
            return null;
        }
    }

    /**
     * Calculates the average latitude and longitude from a list of positions
     */
    private calculateMovingAverage(positions: GPSPosition[]): { latitude: number, longitude: number } {
        if (positions.length === 0) return { latitude: 0, longitude: 0 };

        let sumLat = 0;
        let sumLng = 0;

        for (const pos of positions) {
            sumLat += pos.latitude;
            sumLng += pos.longitude;
        }

        return {
            latitude: sumLat / positions.length,
            longitude: sumLng / positions.length
        };
    }

    private resetFilters(): void {
        this.lastValidPosition = null;
        this.recentPositions = [];
    }

    private processAndEmit(rawPosition: GPSPosition) {
        // Apply filters pipeline
        const filteredPosition = this.processPosition(rawPosition);

        if (filteredPosition && this.onPositionCallback) {
            this.onPositionCallback(filteredPosition);
        }
    }

    /**
     * Stop watching position
     */
    stopTracking(): void {
        if (this.watchId !== null) {
            navigator.geolocation.clearWatch(this.watchId);
            this.watchId = null;
        }

        // Release wake lock
        this.releaseWakeLock();
        this.resetFilters();
    }

    /**
     * Get current position once (without tracking filters mostly, or minimal check)
     */
    async getCurrentPosition(): Promise<GPSPosition> {
        return new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    resolve({
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude,
                        accuracy: position.coords.accuracy,
                        timestamp: position.timestamp,
                        speed: position.coords.speed,
                        heading: position.coords.heading
                    });
                },
                (error) => {
                    reject({
                        code: error.code,
                        message: error.message,
                    });
                },
                {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 0,
                }
            );
        });
    }

    /**
     * Request wake lock to keep screen on during tracking
     */
    private async requestWakeLock(): Promise<void> {
        try {
            if ('wakeLock' in navigator) {
                this.wakeLock = await (navigator as any).wakeLock.request('screen');
                console.log('Wake lock acquired');
            }
        } catch (error) {
            console.error('Wake lock error:', error);
        }
    }

    /**
     * Release wake lock
     */
    private async releaseWakeLock(): Promise<void> {
        if (this.wakeLock) {
            try {
                await this.wakeLock.release();
                this.wakeLock = null;
                console.log('Wake lock released');
            } catch (error) {
                console.error('Wake lock release error:', error);
            }
        }
    }

    /**
     * Check if GPS is available
     */
    isAvailable(): boolean {
        return 'geolocation' in navigator;
    }

    // SIMULATION FOR TESTING
    async simulateRoute() {
        console.log("🚀 Starting GPS Simulation...");
        // Base coordinate (Madrid Sol approx)
        let lat = 40.4168;
        const lng = -3.7038;

        // Simulate 10 steps of ~10 meters each
        const steps = 10;

        for (let i = 0; i <= steps; i++) {
            // 1. Valid Movement (~11m north)
            lat += 0.0001;
            const validPoint: GPSPosition = {
                latitude: lat,
                longitude: lng,
                accuracy: 5, // High accuracy
                timestamp: Date.now(),
                speed: 5 // 5 km/h
            };

            console.log(`📍 Simulating Valid Point #${i}:`, validPoint);
            this.processAndEmit(validPoint);
            await new Promise(r => setTimeout(r, 1000));

            // 2. Jitter/Noise (Should be filtered)
            // Case A: Low Accuracy Jitter (e.g., jump 50m away but accuracy says 100m)
            const noisyPointA: GPSPosition = {
                latitude: lat + 0.0005,
                longitude: lng + 0.0005,
                accuracy: 50,
                timestamp: Date.now(),
                speed: 0
            };
            this.processAndEmit(noisyPointA);

            // Case B: Micro movement (Should be filtered by distance threshold)
            const noisyPointB: GPSPosition = {
                latitude: lat + 0.00001,
                longitude: lng,
                accuracy: 5,
                timestamp: Date.now(),
                speed: 0
            };
            this.processAndEmit(noisyPointB);

            await new Promise(r => setTimeout(r, 200));
        }
        console.log("🏁 Simulation Complete");
    }
}

export const gpsService = new GPSService();
