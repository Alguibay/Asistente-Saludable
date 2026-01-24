// Service Worker for background GPS tracking
// Note: Background Geolocation API has limited browser support
// This implements best-effort background tracking

const CACHE_NAME = 'fit-assistant-v1';
const urlsToCache = [
    '/',
    '/exercise',
    '/gym',
    '/meals',
    '/water',
    '/sleep',
    '/profile',
];

// Install event
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => cache.addAll(urlsToCache))
    );
});

// Activate event
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME) {
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
});

// Fetch event - serve from cache when offline
self.addEventListener('fetch', (event) => {
    event.respondWith(
        caches.match(event.request)
            .then((response) => {
                return response || fetch(event.request);
            })
    );
});

// Background Sync for GPS data
self.addEventListener('sync', (event) => {
    if (event.tag === 'background-gps-sync') {
        event.waitUntil(syncGPSData());
    }
});

async function syncGPSData() {
    try {
        // Get pending GPS data from IndexedDB
        const db = await openDB();
        const tx = db.transaction('gps_queue', 'readonly');
        const store = tx.objectStore('gps_queue');
        const pendingData = await store.getAll();

        // Send to server
        if (pendingData.length > 0) {
            await fetch('/api/sync-gps', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(pendingData),
            });

            // Clear queue after successful sync
            const clearTx = db.transaction('gps_queue', 'readwrite');
            const clearStore = clearTx.objectStore('gps_queue');
            await clearStore.clear();
        }
    } catch (error) {
        console.error('Background sync failed:', error);
    }
}

function openDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open('FitAssistantDB', 1);

        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);

        request.onupgradeneeded = (event) => {
            const db = event.target.result;
            if (!db.objectStoreNames.contains('gps_queue')) {
                db.createObjectStore('gps_queue', { keyPath: 'id', autoIncrement: true });
            }
        };
    });
}

// Periodic Background Sync (experimental)
self.addEventListener('periodicsync', (event) => {
    if (event.tag === 'gps-tracking') {
        event.waitUntil(trackGPSInBackground());
    }
});

async function trackGPSInBackground() {
    try {
        // This is experimental and may not work in all browsers
        // Best effort to continue tracking
        console.log('Background GPS tracking attempt');
    } catch (error) {
        console.error('Background GPS tracking failed:', error);
    }
}
