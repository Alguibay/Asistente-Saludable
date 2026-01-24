// GPS Service for tracking user location during exercise
// Uses Geolocation API with high accuracy

export interface GPSPosition {
    latitude: number;
    longitude: number;
    accuracy: number;
    timestamp: number;
}

export interface GPSError {
    code: number;
    message: string;
}

class GPSService {
    private watchId: number | null = null;
    private wakeLock: any = null;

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
     * Start watching position
     */
    startTracking(
        onPosition: (position: GPSPosition) => void,
        onError?: (error: GPSError) => void
    ): boolean {
        if (!('geolocation' in navigator)) {
            console.error('Geolocation not supported');
            return false;
        }

        // Request wake lock to keep screen on
        this.requestWakeLock();

        this.watchId = navigator.geolocation.watchPosition(
            (position) => {
                const gpsPosition: GPSPosition = {
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude,
                    accuracy: position.coords.accuracy,
                    timestamp: position.timestamp,
                };
                onPosition(gpsPosition);
            },
            (error) => {
                const gpsError: GPSError = {
                    code: error.code,
                    message: error.message,
                };
                if (onError) onError(gpsError);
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
     * Stop watching position
     */
    stopTracking(): void {
        if (this.watchId !== null) {
            navigator.geolocation.clearWatch(this.watchId);
            this.watchId = null;
        }

        // Release wake lock
        this.releaseWakeLock();
    }

    /**
     * Get current position once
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
}

export const gpsService = new GPSService();
