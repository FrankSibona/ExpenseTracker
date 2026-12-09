// contexto donde se guardan todos los gastos, ajustes y categorías
import { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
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
} from 'firebase/firestore'; // funciones de firebase para gestionar gastos
import { db } from '../services/firebase'; // instancia de firebase
import { CATEGORIES as DEFAULT_CATEGORIES, buildCategoryObject } from '../data/categories'; // categorias por defecto
import { getCategoryMonthlyTotals } from '../utils/expenseHelpers'; // funciones para calcular totales por categoria

// Claves de almacenamiento local
export const SETTINGS_STORAGE_KEY = '@expensetracker/settings';
export const CATEGORIES_STORAGE_KEY = '@expensetracker/categories';

// ajustes por defecto
const DEFAULT_SETTINGS = {
    darkMode: false,
    biometricLock: false,
};

// constante donde se guarda todo el contexto
const ExpensesContext = createContext(null);

// funcion que envuelve toda la aplicacion y guarda los datos en el contexto
export function ExpensesProvider({ children }) {
    const [expenses, setExpenses] = useState([]); // lista de gastos
    const [settings, setSettings] = useState(DEFAULT_SETTINGS); // ajustes
    const [categories, setCategories] = useState(DEFAULT_CATEGORIES); // categorias
    const [isExpensesLoaded, setIsExpensesLoaded] = useState(false); // indicador de carga de gastos
    const [isSettingsLoaded, setIsSettingsLoaded] = useState(false); // indicador de carga de ajustes
    const [isCategoriesLoaded, setIsCategoriesLoaded] = useState(false); // indicador de carga de categorias
    const [toastMessage, setToastMessage] = useState(null); // mensaje de notificacion
    const toastTimeoutRef = useRef(null); // referencia al temporizador de la notificacion

    const isLoaded = isExpensesLoaded && isSettingsLoaded && isCategoriesLoaded; // indicador de carga de todos los datos

    // funcion para mostrar una notificacion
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

    // hook para limpiar el temporizador de la notificacion
    useEffect(() => {
        return () => {
            if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
        };
    }, []);

    // hook para cargar los datos desde asyncStorage
    useEffect(() => {
        let isMounted = true;

        async function loadLocalData() {
            try { // se cargan los datos desde asyncStorage
                const [storedSettings, storedCategories] = await Promise.all([
                    AsyncStorage.getItem(SETTINGS_STORAGE_KEY), // se carga settings
                    AsyncStorage.getItem(CATEGORIES_STORAGE_KEY), // se cargan categorias
                ]);

                if (storedSettings !== null && isMounted) { // si se cargan los settings
                    const parsedSettings = JSON.parse(storedSettings); // se parsean los settings
                    setSettings((prev) => ({ ...prev, ...parsedSettings })); // se actualizan los settings
                }

                if (storedCategories !== null && isMounted) { // si se cargan las categorias
                    const parsedCats = JSON.parse(storedCategories); // se parsean las categorias
                    if (Array.isArray(parsedCats) && parsedCats.length > 0) {
                        const baseIds = new Set([ // categorias base por defecto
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
            } catch (error) { // si hay un error al cargar los datos, se muestra un msj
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

    //hook para guardar los ajustes en async storage
    useEffect(() => {
        if (!isSettingsLoaded) return; // si no se han cargado los settings, no se guardan

        // Se guardan los settings en local storage
        AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings)).catch((error) => {
            console.error('[ExpensesContext] Error al guardar ajustes:', error);
        });
    }, [settings, isSettingsLoaded]); // se ejecuta cada vez que cambian los settings o el indicador de carga

    // hook para guardar las categorias
    useEffect(() => {
        if (!isCategoriesLoaded) return; // si no se han cargado las categorias, no se guardan

        AsyncStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(categories)).catch((error) => {
            console.error('[ExpensesContext] Error al guardar categorías:', error);
        });
    }, [categories, isCategoriesLoaded]); // se ejecuta cada vez que cambian las categorias o el indicador de carga

    // hook para suscribirse a los cambios en tiempo real de los gastos
    useEffect(() => {
        let unsubscribe = () => {}; // funcion para cancelar la suscripcion

        try { // intenta obtener los gastos de firebase
            const q = query(collection(db, 'expenses'), orderBy('createdAt', 'desc')); // se crea una consulta para obtener los gastos ordenados por fecha

            unsubscribe = onSnapshot(
                q,
                { includeMetadataChanges: true },
                (snapshot) => {
                    const items = snapshot.docs.map((docSnap) => {
                        const data = docSnap.data({ serverTimestamps: 'estimate' });
                        const hasPendingWrites = Boolean(docSnap.metadata?.hasPendingWrites);

                        // obtener la fecha de creacion del gasto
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

                        // obtener el titulo del gasto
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

    // funcion para agregar un gasto
    const addExpense = (data) => {
        const title = (data.title || data.descripcion || '').trim(); // trim para eliminar espacios en blanco
        const amount = Number(data.amount ?? data.monto ?? 0); // se convierte el monto a numero
        const category = data.category || data.categoria || categories[0]?.name || 'Alimentación'; // se obtiene la categoria del gasto
        const notes = (data.notes ?? data.notas ?? '').trim(); // se obtiene las notas del gasto
        const receiptUrl = data.receiptUrl || null; // se obtiene la url de la imagen del gasto

        // se obtiene la fecha de creacion del gasto
        let createdAtField = serverTimestamp();
        let resolvedCreatedAt = new Date().toISOString();
        if (data.createdAt) {
            const parsedDate = new Date(data.createdAt);
            if (!Number.isNaN(parsedDate.getTime())) {
                createdAtField = Timestamp.fromDate(parsedDate);
                resolvedCreatedAt = parsedDate.toISOString();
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
            createdAt: resolvedCreatedAt,
        };
    };

    // funcion para editar un gasto
    const updateExpense = (id, data) => {
        if (!id) return; // si no hay id, no se puede editar el gasto

        const changes = {
            title: (data.title || '').trim(), // trim para eliminar espacios en blanco
            amount: Number(data.amount ?? 0), // se convierte el monto a numero
            category: data.category || categories[0]?.name || 'Alimentación', // se obtiene la categoria del gasto
            notes: (data.notes ?? '').trim(),
            receiptUrl: data.receiptUrl || null,
        };

        // si la fecha es valida, se actualiza
        if (data.createdAt) {
            const parsedDate = new Date(data.createdAt);
            if (!Number.isNaN(parsedDate.getTime())) { // se valida la fecha
                changes.createdAt = Timestamp.fromDate(parsedDate);
            }
        }

        // actualiza el gasto en firestore
        updateDoc(doc(db, 'expenses', String(id)), changes).catch((err) => {
            console.error('[ExpensesContext] Error al actualizar gasto en Firestore:', err);
        });

        showToast('Cambios guardados'); // muestra msj de exito
    };

    // funcion para eliminar un gasto
    const removeExpense = (id) => {
        if (!id) return; // si no hay id, no se puede eliminar el gasto
        deleteDoc(doc(db, 'expenses', String(id))).catch((err) => {
            console.error('[ExpensesContext] Error al eliminar gasto en Firestore:', err);
        });
        showToast('Gasto eliminado');
    };

    // crear categoria
    // funcion q recibe nombre, icono, color y limite
    const addCategory = ({ name, icon, presetKey, monthlyLimit = null }) => {
        const cleanName = String(name || '').trim();
        if (!cleanName) { // si no hay nombre, no se puede crear la categoría
            return { ok: false, error: 'Ingresá un nombre para la categoría.' };
        }

        const exists = categories.some( // valida si ya existe la categoría con ese nombre
            (c) => c.name.toLowerCase() === cleanName.toLowerCase()
        );
        if (exists) { // si existe, devuelve error
            return { ok: false, error: 'Ya existe una categoría con ese nombre.' };
        }

        // construye la nueva categoría
        const newCategory = buildCategoryObject({
            name: cleanName,
            icon: icon || 'pricetag-outline',
            presetKey: presetKey || 'indigo',
            monthlyLimit,
        });

        // actualiza la lista de categorias con la nueva categoría
        setCategories((prev) => [...prev, newCategory]);
        showToast('Categoría creada');
        return { ok: true, category: newCategory };
    };

    // funcion para editar una categoría
    const updateCategory = (id, { name, icon, presetKey, monthlyLimit }) => {
        const cleanName = String(name || '').trim();
        if (!cleanName) { // si no hay nombre, no se puede editar la categoría
            return { ok: false, error: 'Ingresá un nombre para la categoría.' };
        }

        // evitar que se repita el nombre de la categoría
        const duplicate = categories.some(
            (c) => c.id !== id && c.name.toLowerCase() === cleanName.toLowerCase()
        );
        if (duplicate) {
            return { ok: false, error: 'Ya existe otra categoría con ese nombre.' };
        }

        // obtiene la categoría existente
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
                .filter((e) => e.category === existing.name)
                .forEach((e) => {
                    updateDoc(doc(db, 'expenses', String(e.id)), {
                        category: cleanName,
                    }).catch(() => {});
                });
        }

        showToast('Categoría actualizada');
        return { ok: true, category: updated };
    };

    // funcion para eliminar una categoría
    const removeCategory = (id) => {
        if (categories.length <= 1) { // si solo queda una categoría, no se puede eliminar
            return {
                ok: false,
                error: 'Debe quedar al menos una categoría disponible.',
            };
        }

        // actualiza la lista de categorías eliminando la categoría con el id proporcionado
        setCategories((prev) => prev.filter((c) => c.id !== id));
        showToast('Categoría eliminada');
        return { ok: true };
    };

    // funcion para restaurar las categorías por defecto
    const resetDefaultCategories = () => {
        setCategories(DEFAULT_CATEGORIES);
        showToast('Categorías restauradas');
    };

    // funcion para verificar el límite de una categoría
    const checkCategoryLimit = useCallback(
        ({ categoryName, amount, excludeExpenseId = null, targetDate = null }) => {
            const cat = categories.find((c) => c.name === categoryName); // obtiene la categoría
            const limit = Number(cat?.monthlyLimit || 0); // obtiene el límite de la categoría
            if (!limit || limit <= 0) return null; // si no hay límite, devuelve null

            // obtiene la fecha de referencia
            const refDate = targetDate ? new Date(targetDate) : new Date();
            const safeRef = Number.isNaN(refDate.getTime()) ? new Date() : refDate;
            const targetMonth = safeRef.getMonth(); // obtiene el mes
            const targetYear = safeRef.getFullYear(); // obtiene el año

            // obtiene los totales mensuales de la categoría
            const monthSums = getCategoryMonthlyTotals(
                expenses,
                targetMonth,
                targetYear,
                excludeExpenseId
            );
            // suma todos los gastos para ver cuanto hay hasta ahora
            const existingMonthTotal = monthSums[categoryName] || 0;

            // suma el nuevo gasto a lo sumado antes 
            const newMonthlyTotal = existingMonthTotal + Number(amount || 0);
            if (newMonthlyTotal > limit) { // si lo sumado sobrepasa el limite
                return { // devuelve un objeto con la categoria, el total sumado y el limite
                    categoryName,
                    monthlyTotal: newMonthlyTotal,
                    limit,
                };
            }
            return null; // si no sobrepasa el limite, devuelve null
        },
        [categories, expenses] // sucede cada vez q cambia las categorias o los gastos
    );

    // funcion para actualizar ajustes
    const updateSettings = (newSettings) => {
        setSettings((prev) => ({ // toma los ajustes previos y los actualiza con los nuevos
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
