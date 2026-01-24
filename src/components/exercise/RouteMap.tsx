'use client';

import { useEffect, useRef } from 'react';

interface RouteMapProps {
    coordinates: Array<{ lat: number; lng: number; timestamp: string }>;
    isLive?: boolean;
    height?: string;
}

import { DARK_MODE_TILE_URL, DARK_MODE_TILE_ATTRIBUTION } from '@/lib/mapStyles';

export function RouteMap({ coordinates, isLive = false, height = '300px' }: RouteMapProps) {
    const mapRef = useRef<any>(null);
    const polylineRef = useRef<any>(null);
    const currentMarkerRef = useRef<any>(null);
    const startMarkerRef = useRef<any>(null);
    const mapContainerRef = useRef<HTMLDivElement>(null);
    const leafletRef = useRef<any>(null);

    // Initialize map (client-side only)
    useEffect(() => {
        if (typeof window === 'undefined' || !mapContainerRef.current || mapRef.current) return;

        // Dynamically import Leaflet
        import('leaflet').then((L) => {
            leafletRef.current = L.default;

            // Fix for default marker icons
            delete (L.Icon.Default.prototype as any)._getIconUrl;
            L.Icon.Default.mergeOptions({
                iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
                iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
                shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
            });

            // Create map
            const map = L.map(mapContainerRef.current!, {
                zoomControl: true,
                attributionControl: false,
            }).setView([0, 0], 13);

            // Add tile layer (Dark Mode)
            L.tileLayer(DARK_MODE_TILE_URL, {
                maxZoom: 19,
                attribution: DARK_MODE_TILE_ATTRIBUTION,
            }).addTo(map);

            mapRef.current = map;
        });

        return () => {
            if (mapRef.current) {
                mapRef.current.remove();
                mapRef.current = null;
            }
        };
    }, []);

    // Update route when coordinates change
    useEffect(() => {
        if (!mapRef.current || !leafletRef.current || coordinates.length === 0) return;

        const L = leafletRef.current;
        const map = mapRef.current;
        const latLngs = coordinates.map((coord) => [coord.lat, coord.lng]);

        // Remove old polyline
        if (polylineRef.current) {
            polylineRef.current.remove();
        }

        // Create new polyline
        const polyline = L.polyline(latLngs, {
            color: isLive ? '#10b981' : '#3b82f6',
            weight: 4,
            opacity: 0.8,
        }).addTo(map);

        polylineRef.current = polyline;

        // Add start marker (only once)
        if (!startMarkerRef.current && coordinates.length > 0) {
            const startIcon = L.divIcon({
                className: 'custom-marker',
                html: `<div style="background: #10b981; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);"></div>`,
                iconSize: [24, 24],
                iconAnchor: [12, 12],
            });

            startMarkerRef.current = L.marker([coordinates[0].lat, coordinates[0].lng], {
                icon: startIcon,
            }).addTo(map);
        }

        // Update or create current position marker
        if (coordinates.length > 0) {
            const lastCoord = coordinates[coordinates.length - 1];

            if (currentMarkerRef.current) {
                currentMarkerRef.current.setLatLng([lastCoord.lat, lastCoord.lng]);
            } else {
                const currentIcon = L.divIcon({
                    className: 'custom-marker',
                    html: `<div style="background: #ef4444; width: 16px; height: 16px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3); animation: pulse 2s infinite;"></div>`,
                    iconSize: [16, 16],
                    iconAnchor: [8, 8],
                });

                currentMarkerRef.current = L.marker([lastCoord.lat, lastCoord.lng], {
                    icon: currentIcon,
                }).addTo(map);
            }

            // Center map on current position if live
            if (isLive) {
                map.setView([lastCoord.lat, lastCoord.lng], map.getZoom());
            }
        }

        // Fit bounds to show entire route
        if (coordinates.length > 1 && !isLive) {
            map.fitBounds(polyline.getBounds(), { padding: [20, 20] });
        } else if (coordinates.length === 1) {
            map.setView([coordinates[0].lat, coordinates[0].lng], 15);
        }
    }, [coordinates, isLive]);

    if (coordinates.length === 0) {
        return (
            <div
                className="rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center"
                style={{ height }}
            >
                <div className="text-center p-6">
                    <div className="text-4xl mb-2">🗺️</div>
                    <p className="text-sm opacity-60">El mapa aparecerá cuando inicies el tracking</p>
                </div>
            </div>
        );
    }

    return (
        <div className="relative rounded-2xl overflow-hidden border border-white/10">
            <div ref={mapContainerRef} style={{ height, width: '100%' }} />
            {isLive && (
                <div className="absolute top-3 right-3 bg-green-500/90 backdrop-blur-sm px-3 py-1 rounded-full flex items-center gap-2 z-[1000]">
                    <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
                    <span className="text-xs font-bold text-white">EN VIVO</span>
                </div>
            )}
        </div>
    );
}
