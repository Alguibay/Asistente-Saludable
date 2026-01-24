'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UtensilsCrossed, Camera, Plus, X, Loader2, Sparkles, Search, ScanBarcode, ChevronRight } from 'lucide-react';
import { useMealStore, MealEntry } from '@/stores/useMealStore';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { BarcodeScanner } from '@/components/features/BarcodeScanner';
import { useDebounce } from 'use-debounce';
import { DbFoodLibrary } from '@/lib/supabase';

type InputMode = 'ai' | 'search' | 'barcode';

export function MealTracker() {
    const { getTodayCalories, dailyGoal, addMeal, getTodayMeals, analyzePhoto, removeMeal, searchLibrary, getByBarcode } = useMealStore();

    // Modal & Mode State
    const [showAddModal, setShowAddModal] = useState(false);
    const [inputMode, setInputMode] = useState<InputMode>('search');
    const [isAnalyzing, setIsAnalyzing] = useState(false);

    // Data State
    const [analyzedMeal, setAnalyzedMeal] = useState<Partial<MealEntry> | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<DbFoodLibrary[]>([]);
    const [debouncedQuery] = useDebounce(searchQuery, 500);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Derived State
    const todayCalories = getTodayCalories();
    const progress = Math.min((todayCalories / dailyGoal) * 100, 100);
    const todayMeals = getTodayMeals();

    // Effect for Search
    useEffect(() => {
        if (debouncedQuery.length > 2 && inputMode === 'search') {
            const doSearch = async () => {
                const results = await searchLibrary(debouncedQuery);
                setSearchResults(results);
            };
            doSearch();
        } else {
            setSearchResults([]);
        }
    }, [debouncedQuery, inputMode, searchLibrary]);

    // Handlers
    const handlePhotoCapture = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setInputMode('ai');
        setIsAnalyzing(true);

        try {
            const reader = new FileReader();
            reader.onload = async (event) => {
                try {
                    const originalBase64 = event.target?.result as string;

                    // Client-side resizing to reduce payload size
                    const resizedBase64 = await resizeImage(originalBase64);

                    const analyzed = await analyzePhoto(resizedBase64);
                    setAnalyzedMeal(analyzed);
                    setIsAnalyzing(false);
                } catch (error) {
                    console.error('Error analyzing photo:', error);
                    setIsAnalyzing(false);
                    alert('Error al analizar la imagen. Por favor intenta de nuevo.');
                }
            };
            reader.readAsDataURL(file);
        } catch (error) {
            console.error('Error reading file:', error);
            setIsAnalyzing(false);
            alert('Error al leer el archivo.');
        }
    };

    // Helper to resize image
    const resizeImage = (base64Str: string, maxWidth = 800): Promise<string> => {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.src = base64Str;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                let width = img.width;
                let height = img.height;

                if (width > maxWidth) {
                    height *= maxWidth / width;
                    width = maxWidth;
                }

                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx?.drawImage(img, 0, 0, width, height);
                resolve(canvas.toDataURL('image/jpeg', 0.7));
            };
            img.onerror = () => reject(new Error('Failed to load image for resizing'));
        });
    };

    const handleBarcodeDetected = async (code: string) => {
        setIsAnalyzing(true);
        const food = await getByBarcode(code);
        setIsAnalyzing(false);

        if (food) {
            setAnalyzedMeal({
                name: food.name,
                calories: food.calories,
                protein: food.protein,
                carbs: food.carbs,
                fat: food.fat,
                mealType: 'snack' // Default, user can change
            });
            setInputMode('ai'); // Switch to "Result View" (reusing AI view for now)
        } else {
            alert('Producto no encontrado. Intenta buscarlo por nombre.');
            setInputMode('search');
        }
    };

    const handleSelectFood = (food: DbFoodLibrary) => {
        setAnalyzedMeal({
            name: food.name,
            calories: food.calories,
            protein: food.protein,
            carbs: food.carbs,
            fat: food.fat,
            mealType: 'snack'
        });
        setInputMode('ai'); // Switch to "Result View"
    };

    const handleConfirmMeal = () => {
        if (analyzedMeal) {
            addMeal(analyzedMeal as Omit<MealEntry, 'id' | 'date' | 'time'>);
            handleCloseModal();
        }
    };

    const handleCloseModal = () => {
        setShowAddModal(false);
        setAnalyzedMeal(null);
        setSearchQuery('');
        setSearchResults([]);
        setInputMode('search'); // Reset to default
    };

    const openModal = (mode: InputMode) => {
        setInputMode(mode);
        setShowAddModal(true);
        if (mode === 'ai') {
            setTimeout(() => fileInputRef.current?.click(), 100);
        }
    };

    return (
        <motion.div
            className="tracker-card food v-stack"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
        >
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-3 rounded-2xl" style={{ backgroundColor: 'rgba(249, 115, 22, 0.15)' }}>
                        <UtensilsCrossed size={26} style={{ color: 'var(--accent-400)' }} />
                    </div>
                    <div className="v-stack-sm" style={{ gap: '2px' }}>
                        <h3 className="text-xl font-bold tracking-tight">Comidas</h3>
                        <p className="text-xs font-bold uppercase tracking-widest opacity-40">
                            Meta: {dailyGoal} kcal
                        </p>
                    </div>
                </div>
            </div>

            <div className="flex items-center justify-between gap-6 py-2">
                <ProgressRing
                    progress={progress}
                    size={110}
                    strokeWidth={10}
                    color="var(--accent-400)"
                    bgColor="rgba(255,255,255,0.05)"
                >
                    <div className="text-center v-stack-sm" style={{ gap: '0' }}>
                        <span className="text-2xl font-black tracking-tighter" style={{ color: 'var(--accent-300)' }}>
                            {todayCalories}
                        </span>
                        <p className="text-[10px] font-bold uppercase tracking-widest opacity-40">kcal</p>
                    </div>
                </ProgressRing>

                <div className="flex-1 v-stack-sm" style={{ gap: '8px' }}>
                    <div className="p-3 rounded-2xl bg-white/5 border border-white/5">
                        <p className="text-xs font-bold uppercase tracking-widest opacity-40 mb-1">Hoy</p>
                        <p className="text-lg font-bold tracking-tight">{todayMeals.length} registros</p>
                    </div>

                    {/* Quick Actions Grid */}
                    <div className="grid grid-cols-3 gap-2">
                        <motion.button
                            whileTap={{ scale: 0.9 }}
                            onClick={() => openModal('search')}
                            className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10"
                        >
                            <Search size={20} className="opacity-70" />
                        </motion.button>
                        <motion.button
                            whileTap={{ scale: 0.9 }}
                            onClick={() => openModal('barcode')}
                            className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10"
                        >
                            <ScanBarcode size={20} className="opacity-70" />
                        </motion.button>
                        <motion.button
                            whileTap={{ scale: 0.9 }}
                            onClick={() => openModal('ai')}
                            className="p-3 rounded-xl bg-gradient-to-br from-orange-500 to-red-600 text-white shadow-lg flex items-center justify-center"
                        >
                            <Camera size={20} />
                        </motion.button>
                    </div>
                </div>
            </div>

            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handlePhotoCapture}
                className="hidden"
            />

            {/* Today's Meals List */}
            {todayMeals.length > 0 && (
                <div className="v-stack-sm mt-2">
                    <p className="text-[10px] font-bold uppercase tracking-widest opacity-30 ml-1">Últimos registros</p>
                    <div className="v-stack-sm">
                        {todayMeals.slice(-3).map((meal) => (
                            <motion.div
                                key={meal.id}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="flex items-center justify-between p-4 rounded-2xl transition-all hover:bg-white/5"
                                style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}
                            >
                                <div className="flex-1 v-stack-sm" style={{ gap: '2px' }}>
                                    <p className="font-bold text-sm tracking-tight">{meal.name}</p>
                                    <p className="text-xs font-medium opacity-40">
                                        {meal.time} · {meal.calories} kcal
                                    </p>
                                </div>
                                <button
                                    onClick={() => removeMeal(meal.id)}
                                    className="p-2 rounded-xl hover:bg-white/10 opacity-40 hover:opacity-100 transition-all"
                                >
                                    <X size={18} />
                                </button>
                            </motion.div>
                        ))}
                    </div>
                </div>
            )}

            {/* Main Interaction Modal */}
            <AnimatePresence>
                {showAddModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
                        onClick={handleCloseModal}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="glass-card w-full max-w-sm h-[500px] flex flex-col relative overflow-hidden p-0"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Modal Header Tabs */}
                            {analyzedMeal ? null : (
                                <div className="flex border-b border-white/10 p-2 bg-black/20">
                                    {(['search', 'ai', 'barcode'] as const).map((mode) => (
                                        <button
                                            key={mode}
                                            onClick={() => mode === 'ai' ? fileInputRef.current?.click() : setInputMode(mode)}
                                            className={`flex-1 py-3 rounded-xl flex items-center justify-center gap-2 transaction-all font-bold text-xs uppercase tracking-wider
                                                ${inputMode === mode ? 'bg-white/10 text-white shadow-inner' : 'opacity-40 hover:opacity-100'}
                                            `}
                                        >
                                            {mode === 'search' && <Search size={16} />}
                                            {mode === 'ai' && <Camera size={16} />}
                                            {mode === 'barcode' && <ScanBarcode size={16} />}
                                            {mode === 'search' ? 'Buscar' : mode === 'ai' ? 'Foto IA' : 'Scanner'}
                                        </button>
                                    ))}
                                </div>
                            )}

                            {/* Modal Content */}
                            <div className="flex-1 overflow-y-auto p-4 relative">
                                {/* SCANNER MODE */}
                                {inputMode === 'barcode' && !analyzedMeal && (
                                    <div className="h-full flex flex-col">
                                        <BarcodeScanner
                                            onResult={handleBarcodeDetected}
                                            onClose={() => setInputMode('search')}
                                        />
                                    </div>
                                )}

                                {/* SEARCH MODE */}
                                {inputMode === 'search' && !analyzedMeal && (
                                    <div className="v-stack">
                                        <div className="relative">
                                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 opacity-40" size={20} />
                                            <input
                                                type="text"
                                                placeholder="Buscar alimento (ej. Manzana)"
                                                autoFocus
                                                value={searchQuery}
                                                onChange={(e) => setSearchQuery(e.target.value)}
                                                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 font-lg focus:outline-none focus:border-orange-500 transition-colors"
                                            />
                                        </div>

                                        <div className="v-stack-sm">
                                            {searchResults.length > 0 ? (
                                                searchResults.map(food => (
                                                    <button
                                                        key={food.id}
                                                        onClick={() => handleSelectFood(food)}
                                                        className="w-full p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 flex items-center justify-between transition-all"
                                                    >
                                                        <div className="text-left">
                                                            <p className="font-bold">{food.name}</p>
                                                            <p className="text-xs opacity-50">{food.brand} · {food.calories} kcal</p>
                                                        </div>
                                                        <ChevronRight size={18} className="opacity-30" />
                                                    </button>
                                                ))
                                            ) : (
                                                searchQuery.length > 2 && (
                                                    <div className="v-stack-sm p-4 text-center">
                                                        <p className="opacity-40 mb-4">No se encontraron resultados exactos</p>
                                                        <button
                                                            onClick={() => {
                                                                setAnalyzedMeal({ name: searchQuery, calories: 0, protein: 0, carbs: 0, fat: 0, mealType: 'snack' });
                                                                setInputMode('ai'); // Switch to editor mode
                                                            }}
                                                            className="btn btn-secondary w-full"
                                                        >
                                                            Crear "{searchQuery}" manualmente
                                                        </button>
                                                    </div>
                                                )
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* ANALYSIS / RESULT MODE (Used for AI, Scan Result, Search Selection) */}
                                {(inputMode === 'ai' || analyzedMeal) && (
                                    <div className="h-full flex flex-col justify-center">
                                        {isAnalyzing ? (
                                            <div className="flex flex-col items-center py-8">
                                                <Loader2 size={48} className="animate-spin text-orange-500" />
                                                <p className="mt-4 text-xl font-bold">Procesando...</p>
                                                <p className="text-sm opacity-60">Obteniendo información nutricional</p>
                                            </div>
                                        ) : analyzedMeal ? (
                                            <div className="v-stack-sm animate-in fade-in zoom-in duration-300">
                                                <div className="flex items-center gap-3 justify-center mb-2">
                                                    <Sparkles size={18} className="text-celebrate" />
                                                    <h3 className="text-lg font-bold">Información Nutricional</h3>
                                                </div>

                                                <div className="v-stack-sm p-4 rounded-2xl bg-white/5 border border-white/10">
                                                    <div className="v-stack-sm" style={{ gap: '2px' }}>
                                                        <label className="text-[10px] font-bold uppercase opacity-40 ml-1">Nombre</label>
                                                        <input
                                                            type="text"
                                                            value={analyzedMeal.name || ''}
                                                            onChange={(e) => setAnalyzedMeal({ ...analyzedMeal, name: e.target.value })}
                                                            className="bg-white/5 border border-white/10 rounded-xl p-3 font-bold focus:outline-none focus:border-orange-500"
                                                        />
                                                    </div>

                                                    <div className="grid grid-cols-2 gap-3 mt-2">
                                                        <div className="v-stack-sm" style={{ gap: '2px' }}>
                                                            <label className="text-[10px] font-bold uppercase opacity-40 ml-1">Calorías</label>
                                                            <input
                                                                type="number"
                                                                value={analyzedMeal.calories || ''}
                                                                onChange={(e) => setAnalyzedMeal({ ...analyzedMeal, calories: parseInt(e.target.value) || 0 })}
                                                                className="bg-white/5 border border-white/10 rounded-xl p-3 font-bold text-center focus:outline-none focus:border-orange-500"
                                                            />
                                                        </div>
                                                        <div className="v-stack-sm" style={{ gap: '2px' }}>
                                                            <label className="text-[10px] font-bold uppercase opacity-40 ml-1">Comida</label>
                                                            <select
                                                                value={analyzedMeal.mealType || 'snack'}
                                                                onChange={(e) => setAnalyzedMeal({ ...analyzedMeal, mealType: e.target.value as any })}
                                                                className="bg-white/5 border border-white/10 rounded-xl p-3 font-bold focus:outline-none focus:border-orange-500"
                                                            >
                                                                <option value="breakfast">Desayuno</option>
                                                                <option value="lunch">Almuerzo</option>
                                                                <option value="dinner">Cena</option>
                                                                <option value="snack">Snack</option>
                                                            </select>
                                                        </div>
                                                    </div>

                                                    <div className="grid grid-cols-3 gap-2 mt-2">
                                                        {[
                                                            { l: 'P (g)', k: 'protein' },
                                                            { l: 'C (g)', k: 'carbs' },
                                                            { l: 'G (g)', k: 'fat' },
                                                        ].map((m) => (
                                                            <div key={m.l} className="v-stack-sm" style={{ gap: '2px' }}>
                                                                <label className="text-[10px] font-bold uppercase opacity-40 text-center">{m.l}</label>
                                                                <input
                                                                    type="number"
                                                                    value={(analyzedMeal as any)[m.k] || ''}
                                                                    onChange={(e) => setAnalyzedMeal({ ...analyzedMeal, [m.k]: parseInt(e.target.value) || 0 })}
                                                                    className="bg-white/5 border border-white/10 rounded-xl p-2 text-center text-sm focus:outline-none focus:border-orange-500 font-bold"
                                                                />
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>

                                                <div className="flex gap-2 mt-4">
                                                    <button
                                                        onClick={handleCloseModal}
                                                        className="flex-1 py-3 rounded-xl font-bold bg-white/5 hover:bg-white/10"
                                                    >
                                                        Cancelar
                                                    </button>
                                                    <button
                                                        onClick={handleConfirmMeal}
                                                        className="flex-2 py-3 rounded-xl font-bold bg-gradient-to-r from-orange-500 to-orange-600 shadow-lg shadow-orange-500/20"
                                                    >
                                                        Confirmar
                                                    </button>
                                                </div>
                                            </div>
                                        ) : null}
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}
