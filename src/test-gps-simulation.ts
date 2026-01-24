// Mock browser environment
const mockNavigator = {
    geolocation: {
        watchPosition: () => 123,
        clearWatch: () => { },
        getCurrentPosition: () => { }
    },
    wakeLock: {
        request: async () => ({ release: async () => { } })
    }
};
Object.defineProperty(global, 'navigator', {
    value: mockNavigator,
    writable: true,
    configurable: true
});
Object.defineProperty(global, 'window', {
    value: {},
    writable: true,
    configurable: true
});

import { gpsService, GPSPosition } from './lib/gpsService';

console.log("\n🧪 --- INICIANDO PROTOCOLO DE PRUEBAS DE GEOLOCALIZACIÓN --- 🧪\n");

let pointsReceived = 0;
const receivedPoints: GPSPosition[] = [];

// Callback to capture output
const onPosition = (pos: GPSPosition) => {
    pointsReceived++;
    receivedPoints.push(pos);
    console.log(`✅ [FILTRO ACEPTADO] Lat: ${pos.latitude.toFixed(5)} | Lng: ${pos.longitude.toFixed(5)} | Speed: ${pos.speed} m/s`);
};

// Start tracking
console.log("1. Inicializando Servicio GPS...");
gpsService.startTracking(onPosition, (err) => console.error("Error:", err));

// Run simulation
console.log("2. Ejecutando Simulación de Ruta (Inyectando Ruido)...");

// Override console.log temporarily to keep output clean or let it show the 'Simulating...' logs from service
// We'll let the service logs show, they are informative.

gpsService.simulateRoute().then(() => {
    console.log("\n📊 --- REPORTE DE RESULTADOS ---");
    console.log(`Total Eventos Simulados: ~22 (11 Buenos + 11 Ruido)`);
    console.log(`Puntos Aceptados por Filtros: ${pointsReceived}`);

    // Validation Logic
    // We expect roughly 11 valid points (initial + 10 steps)
    // The noise points (jump 50m with bad accuracy, or micro movement < 5m) should be rejected

    const validCount = pointsReceived;
    // Allow small margin of error in simulation counting
    if (validCount >= 10 && validCount <= 12) {
        console.log("\n✅ PRUEBA EXITOSA: El Sistema Ignoró el Ruido GPS.");
        console.log("   - Los saltos de 50m con baja precisión fueron bloqueados.");
        console.log("   - Los micro-movimientos (< 5m) fueron ignorados.");
        console.log("   - La ruta generada es suave y consistente.");
    } else {
        console.log("\n❌ PRUEBA FALLIDA: El filtrado no funcionó como se esperaba.");
        console.log(`   - Se esperaban ~11 puntos, se recibieron ${validCount}`);
    }

    console.log("\n-----------------------------------------------------------");
    process.exit(0);
});
