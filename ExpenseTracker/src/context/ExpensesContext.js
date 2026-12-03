import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    collection,
    query,
    orderBy,
    onSnapshot,
    addDoc,
    deleteDoc,
    updateDoc,
    doc,
    serverTimestamp,
    Timestamp,
} from 'firebase/firestore';
import { db } from '../services/firebase';
import { CATEGORIES as DEFAULT_CATEGORIES, buildCategoryObject } from '../data/categories';

// Claves de almacenamiento local
export const EXPENSES_STORAGE_KEY = '@expensetracker/expenses';
export const SETTINGS_STORAGE_KEY = '@expensetracker/settings';
export const CATEGORIES_STORAGE_KEY = '@expensetracker/categories';

const DEFAULT_SETTINGS = {
    notifications: true,
    darkMode: false,
    biometricLock: false,
};

const ExpensesContext = createContext(null);

export function ExpensesProvider({ children }) {
    const [expenses, setExpenses] = useState([]);
    const [settings, setSettings] = useState(DEFAULT_SETTINGS);
    const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
    const [isExpensesLoaded, setIsExpensesLoaded] = useState(false);
    const [isSettingsLoaded, setIsSettingsLoaded] = useState(false);
    const [isCategoriesLoaded, setIsCategoriesLoaded] = useState(false);
    const [toastMessage, setToastMessage] = useState(null);
    const toastTimeoutRef = useRef(null);

    const isLoaded = isExpensesLoaded && isSettingsLoaded && isCategoriesLoaded;

    const showToast = useCallback((message, type = 'success', duration = 2400) => {
        if (!message) return;
        if (toastTimeoutRef.current) {
            clearTimeout(toastTimeoutRef.current);
        }
        setToastMessage({ message, type });
        toastTimeoutRef.current = setTimeout(() => {
            setToastMessage(null);
        }, duration);
    }, []);

    useEffect(() => {
        return () => {
            if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
        };
    }, []);

    // 1. Hidratación de ajustes y categorías desde AsyncStorage
    useEffect(() => {
        let isMounted = true;

        async function loadLocalData() {
            try {
                const [storedSettings, storedCategories] = await Promise.all([
                    AsyncStorage.getItem(SETTINGS_STORAGE_KEY),
                    AsyncStorage.getItem(CATEGORIES_STORAGE_KEY),
                ]);

                if (storedSettings !== null && isMounted) {
                    const parsedSettings = JSON.parse(storedSettings);
                    setSettings((prev) => ({ ...prev, ...parsedSettings }));
                }

                if (storedCategories !== null && isMounted) {
                    const parsedCats = JSON.parse(storedCategories);
                    if (Array.isArray(parsedCats) && parsedCats.length > 0) {
                        const baseIds = new Set([
                            'alimentacion',
                            'transporte',
                            'servicios',
                            'salud',
                            'entretenimiento',
                            'otros',
                        ]);
                        const migrated = parsedCats.map((c) => {
                            // Si es una categoría base, aplicar el color limpio actual de su rubro
                            if (baseIds.has(c.id)) {
                                const baseDef = DEFAULT_CATEGORIES.find((d) => d.id === c.id);
                                if (baseDef) {
                                    return buildCategoryObject({
                                        ...c,
                                        presetKey: baseDef.presetKey,
                                    });
                                }
                            }
                            return buildCategoryObject(c);
                        });

                        // Asegurar que exista la categoría "Otros" si aún no estaba creada
                        const hasOtros = migrated.some(
                            (c) => c.id === 'otros' || c.name.toLowerCase() === 'otros'
                        );
                        if (!hasOtros) {
                            const otrosDef = DEFAULT_CATEGORIES.find((d) => d.id === 'otros');
                            if (otrosDef) migrated.push(otrosDef);
                        }

                        setCategories(migrated);
                    }
                }
            } catch (error) {
                console.error('[ExpensesContext] Error al hidratar datos locales:', error);
            } finally {
                if (isMounted) {
                    setIsSettingsLoaded(true);
                    setIsCategoriesLoaded(true);
                }
            }
        }

        loadLocalData();

        return () => {
            isMounted = false;
        };
    }, []);

    // 2a. Persistencia de ajustes en AsyncStorage
    useEffect(() => {
        if (!isSettingsLoaded) return;

        AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings)).catch((error) => {
            console.error('[ExpensesContext] Error al guardar ajustes:', error);
        });
    }, [settings, isSettingsLoaded]);

    // 2b. Persistencia de categorías personalizadas en AsyncStorage
    useEffect(() => {
        if (!isCategoriesLoaded) return;

        AsyncStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(categories)).catch((error) => {
            console.error('[ExpensesContext] Error al guardar categorías:', error);
        });
    }, [categories, isCategoriesLoaded]);

    // 3. Suscripción en tiempo real a Cloud Firestore para gastos
    useEffect(() => {
        let unsubscribe = () => {};

        try {
            const q = query(collection(db, 'expenses'), orderBy('createdAt', 'desc'));

            unsubscribe = onSnapshot(
                q,
                { includeMetadataChanges: true },
                (snapshot) => {
                    const items = snapshot.docs.map((docSnap) => {
                        const data = docSnap.data({ serverTimestamps: 'estimate' });
                        const hasPendingWrites = Boolean(docSnap.metadata?.hasPendingWrites);

                        let createdAt = new Date().toISOString();
                        if (data.createdAt) {
                            if (typeof data.createdAt.toDate === 'function') {
                                createdAt = data.createdAt.toDate().toISOString();
                            } else if (data.createdAt instanceof Date) {
                                createdAt = data.createdAt.toISOString();
                            } else if (typeof data.createdAt === 'string') {
                                createdAt = data.createdAt;
                            }
                        }

                        const title = (data.title || data.descripcion || '').trim();
                        const amount = Number(data.amount ?? data.monto ?? 0);
                        const category = data.category || data.categoria || 'Alimentación';
                        const notes = (data.notes ?? data.notas ?? '').trim();
                        const receiptUrl = data.receiptUrl || null;

                        return {
                            id: docSnap.id,
                            title,
                            amount,
                            category,
                            notes,
                            receiptUrl,
                            createdAt,
                            hasPendingWrites,
                            descripcion: title,
                            monto: amount,
                            categoria: category,
                            notas: notes,
                            fecha: createdAt,
                        };
                    });

                    setExpenses(items);
                    setIsExpensesLoaded(true);
                },
                (error) => {
                    console.error('[ExpensesContext] Error en onSnapshot de Firestore:', error);
                    setIsExpensesLoaded(true);
                }
            );
        } catch (err) {
            console.error('[ExpensesContext] Error al inicializar Firestore listener:', err);
            setIsExpensesLoaded(true);
        }

        return () => {
            unsubscribe();
        };
    }, []);

    // 4. Alta de gasto
    const addExpense = (data) => {
        const title = (data.title || data.descripcion || '').trim();
        const amount = Number(data.amount ?? data.monto ?? 0);
        const category = data.category || data.categoria || categories[0]?.name || 'Alimentación';
        const notes = (data.notes ?? data.notas ?? '').trim();
        const receiptUrl = data.receiptUrl || null;

        let createdAtField = serverTimestamp();
        if (data.createdAt) {
            const parsedDate = new Date(data.createdAt);
            if (!Number.isNaN(parsedDate.getTime())) {
                createdAtField = Timestamp.fromDate(parsedDate);
            }
        }

        const newDocData = {
            title,
            amount,
            category,
            notes,
            receiptUrl,
            createdAt: createdAtField,
        };

        addDoc(collection(db, 'expenses'), newDocData).catch((err) => {
            console.error('[ExpensesContext] Error al guardar gasto en Firestore:', err);
        });

        showToast('Gasto guardado');

        return {
            title,
            amount,
            category,
            notes,
            receiptUrl,
            createdAt: new Date().toISOString(),
            descripcion: title,
            monto: amount,
            categoria: category,
            notas: notes,
            fecha: new Date().toISOString(),
        };
    };

    // 4b. Edición de gasto
    const updateExpense = (id, data) => {
        if (!id) return;

        const changes = {
            title: (data.title || '').trim(),
            amount: Number(data.amount ?? 0),
            category: data.category || categories[0]?.name || 'Alimentación',
            notes: (data.notes ?? '').trim(),
            receiptUrl: data.receiptUrl || null,
        };

        if (data.createdAt) {
            const parsedDate = new Date(data.createdAt);
            if (!Number.isNaN(parsedDate.getTime())) {
                changes.createdAt = Timestamp.fromDate(parsedDate);
            }
        }

        updateDoc(doc(db, 'expenses', String(id)), changes).catch((err) => {
            console.error('[ExpensesContext] Error al actualizar gasto en Firestore:', err);
        });

        showToast('Cambios guardados');
    };

    // 5. Baja de gasto
    const removeExpense = (id) => {
        if (!id) return;
        deleteDoc(doc(db, 'expenses', String(id))).catch((err) => {
            console.error('[ExpensesContext] Error al eliminar gasto en Firestore:', err);
        });
        showToast('Gasto eliminado');
    };

    // 6. CRUD de categorías
    const addCategory = ({ name, icon, presetKey, monthlyLimit = null }) => {
        const cleanName = String(name || '').trim();
        if (!cleanName) {
            return { ok: false, error: 'Ingresá un nombre para la categoría.' };
        }

        const exists = categories.some(
            (c) => c.name.toLowerCase() === cleanName.toLowerCase()
        );
        if (exists) {
            return { ok: false, error: 'Ya existe una categoría con ese nombre.' };
        }

        const newCategory = buildCategoryObject({
            name: cleanName,
            icon: icon || 'pricetag-outline',
            presetKey: presetKey || 'indigo',
            monthlyLimit,
        });

        setCategories((prev) => [...prev, newCategory]);
        showToast('Categoría creada');
        return { ok: true, category: newCategory };
    };

    const updateCategory = (id, { name, icon, presetKey, monthlyLimit }) => {
        const cleanName = String(name || '').trim();
        if (!cleanName) {
            return { ok: false, error: 'Ingresá un nombre para la categoría.' };
        }

        const duplicate = categories.some(
            (c) => c.id !== id && c.name.toLowerCase() === cleanName.toLowerCase()
        );
        if (duplicate) {
            return { ok: false, error: 'Ya existe otra categoría con ese nombre.' };
        }

        const existing = categories.find((c) => c.id === id);
        const updated = buildCategoryObject({
            id,
            name: cleanName,
            icon: icon || existing?.icon || 'pricetag-outline',
            presetKey: presetKey || existing?.presetKey || 'indigo',
            monthlyLimit: monthlyLimit !== undefined ? monthlyLimit : existing?.monthlyLimit,
        });

        setCategories((prev) => prev.map((c) => (c.id === id ? updated : c)));

        // Si cambió el nombre, actualizamos los gastos asociados para mantener consistencia
        if (existing && existing.name !== cleanName) {
            expenses
                .filter((e) => (e.category || e.categoria) === existing.name)
                .forEach((e) => {
                    updateDoc(doc(db, 'expenses', String(e.id)), {
                        category: cleanName,
                    }).catch(() => {});
                });
        }

        showToast('Categoría actualizada');
        return { ok: true, category: updated };
    };

    const removeCategory = (id) => {
        if (categories.length <= 1) {
            return {
                ok: false,
                error: 'Debe quedar al menos una categoría disponible.',
            };
        }

        setCategories((prev) => prev.filter((c) => c.id !== id));
        showToast('Categoría eliminada');
        return { ok: true };
    };

    const resetDefaultCategories = () => {
        setCategories(DEFAULT_CATEGORIES);
        showToast('Categorías restauradas');
    };

    const checkCategoryLimit = useCallback(
        ({ categoryName, amount, excludeExpenseId = null, targetDate = null }) => {
            const cat = categories.find((c) => c.name === categoryName);
            const limit = Number(cat?.monthlyLimit || 0);
            if (!limit || limit <= 0) return null;

            const refDate = targetDate ? new Date(targetDate) : new Date();
            const safeRef = Number.isNaN(refDate.getTime()) ? new Date() : refDate;
            const targetMonth = safeRef.getMonth();
            const targetYear = safeRef.getFullYear();

            const existingMonthTotal = expenses.reduce((acc, item) => {
                if (excludeExpenseId && String(item.id) === String(excludeExpenseId)) {
                    return acc;
                }
                const itemCat = item.category || item.categoria || '';
                if (itemCat !== categoryName) return acc;

                const dateStr = item.createdAt || item.fecha;
                if (!dateStr) return acc;
                const d = new Date(dateStr);
                if (d.getMonth() === targetMonth && d.getFullYear() === targetYear) {
                    return acc + Number(item.amount ?? item.monto ?? 0);
                }
                return acc;
            }, 0);

            const newMonthlyTotal = existingMonthTotal + Number(amount || 0);
            if (newMonthlyTotal > limit) {
                return {
                    categoryName,
                    monthlyTotal: newMonthlyTotal,
                    limit,
                };
            }
            return null;
        },
        [categories, expenses]
    );

    const updateSettings = (newSettings) => {
        setSettings((prev) => ({
            ...prev,
            ...(typeof newSettings === 'function' ? newSettings(prev) : newSettings),
        }));
    };

    return (
        <ExpensesContext.Provider
            value={{
                expenses,
                isLoaded,
                addExpense,
                updateExpense,
                removeExpense,
                categories,
                addCategory,
                updateCategory,
                removeCategory,
                resetDefaultCategories,
                checkCategoryLimit,
                settings,
                updateSettings,
                toastMessage,
                showToast,
            }}
        >
            {children}
        </ExpensesContext.Provider>
    );
}

export function useExpenses() {
    const context = useContext(ExpensesContext);
    if (!context) {
        throw new Error('useExpenses debe ser utilizado dentro de un ExpensesProvider');
    }
    return context;
}
