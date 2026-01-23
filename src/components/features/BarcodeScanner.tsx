'use client';

import { useEffect, useRef, useState } from 'react';
import { Html5QrcodeScanner, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { X, AlertCircle } from 'lucide-react';

interface BarcodeScannerProps {
    onResult: (result: string) => void;
    onClose: () => void;
}

export function BarcodeScanner({ onResult, onClose }: BarcodeScannerProps) {
    const scannerRef = useRef<Html5QrcodeScanner | null>(null);

    useEffect(() => {
        // Initialize scanner only once
        if (!scannerRef.current) {
            scannerRef.current = new Html5QrcodeScanner(
                "reader",
                {
                    fps: 10,
                    qrbox: { width: 250, height: 250 },
                    aspectRatio: 1.0,
                    formatsToSupport: [Html5QrcodeSupportedFormats.EAN_13, Html5QrcodeSupportedFormats.UPC_A]
                },
                /* verbose= */ false
            );

            scannerRef.current.render(
                (decodedText) => {
                    // Success callback
                    if (scannerRef.current) {
                        try {
                            scannerRef.current.clear();
                        } catch (e) {
                            console.error("Failed to clear scanner", e);
                        }
                    }
                    onResult(decodedText);
                },
                () => {
                    // Error callback ignored
                }
            );
        }

        // Cleanup function
        return () => {
            if (scannerRef.current) {
                try {
                    scannerRef.current.clear();
                } catch (e) {
                    console.error("Failed to clear scanner on unmount", e);
                }
            }
        };
    }, [onResult]);

    return (
        <div className="relative w-full h-full flex flex-col items-center justify-center bg-black/90 p-4 rounded-3xl overflow-hidden">
            <button
                onClick={onClose}
                className="absolute top-4 right-4 z-50 p-2 bg-white/10 rounded-full backdrop-blur-md text-white"
            >
                <X size={24} />
            </button>

            <div id="reader" className="w-full max-w-[300px] rounded-xl overflow-hidden shadow-2xl border-2 border-white/20"></div>

            <div className="mt-6 text-center">
                <p className="text-white font-bold text-lg">Escanea el código de barras</p>
                <p className="text-white/60 text-sm mt-1">Apunta la cámara al código del producto</p>
            </div>

            {scanError && (
                <div className="absolute bottom-4 left-4 right-4 p-4 bg-red-500/90 rounded-xl flex items-center gap-3 text-white">
                    <AlertCircle size={24} />
                    <p className="text-sm font-medium">{scanError}</p>
                </div>
            )}
        </div>
    );
}
