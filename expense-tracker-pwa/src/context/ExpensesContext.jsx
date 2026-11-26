import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  addDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../services/firebase';

// Claves de almacenamiento
export const EXPENSES_STORAGE_KEY = '@expensetracker/expenses';
export const SETTINGS_STORAGE_KEY = '@expensetracker/settings';

export const DEFAULT_SETTINGS = {
  recordatorios: true,
  alertasPresupuesto: true,
  resumenSemanal: false,
  // Compatibilidad con React Native
  notifications: true,
  darkMode: false,
};

function loadStoredSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null
      ? { ...DEFAULT_SETTINGS, ...parsed }
      : DEFAULT_SETTINGS;
  } catch (err) {
    console.error('[ExpensesContext] Error al leer ajustes de localStorage:', err);
    return DEFAULT_SETTINGS;
  }
}

const ExpensesContext = createContext(null);

export function ExpensesProvider({ children }) {
  const [expenses, setExpenses] = useState([]);
  const [settings, setSettings] = useState(() => loadStoredSettings());
  const [isLoaded, setIsLoaded] = useState(false);

  // 1. Escuchar gastos en tiempo real desde Cloud Firestore con onSnapshot
  useEffect(() => {
    let unsubscribe = () => {};

    try {
      const q = query(collection(db, 'expenses'), orderBy('createdAt', 'desc'));

      unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const items = snapshot.docs.map((docSnap) => {
            const data = docSnap.data({ serverTimestamps: 'estimate' });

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

            return {
              id: docSnap.id,
              title,
              amount,
              category,
              notes,
              createdAt,
              // Aliases para compatibilidad con vistas existentes
              descripcion: title,
              monto: amount,
              categoria: category,
              notas: notes,
              fecha: createdAt,
            };
          });

          setExpenses(items);
          setIsLoaded(true);
        },
        (error) => {
          console.error('[ExpensesContext] Error en onSnapshot de Firestore:', error);
          setIsLoaded(true);
        }
      );
    } catch (err) {
      console.error('[ExpensesContext] Error al inicializar listener de Firestore:', err);
      setIsLoaded(true);
    }

    return () => {
      unsubscribe();
    };
  }, []);

  // 2. Persistir únicamente ajustes en localStorage
  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch (err) {
      console.error('[ExpensesContext] Error al guardar ajustes en localStorage:', err);
    }
  }, [settings]);

  // 3. Alta de gasto con serverTimestamp() en Firestore sin bloquear con await (Optimistic UI)
  const addExpense = (data) => {
    const title = (data.title || data.descripcion || '').trim();
    const amount = Number(data.amount ?? data.monto ?? 0);
    const category = data.category || data.categoria || 'Alimentación';
    const notes = (data.notes ?? data.notas ?? '').trim();

    const newDocData = {
      title,
      amount,
      category,
      notes,
      createdAt: serverTimestamp(),
    };

    addDoc(collection(db, 'expenses'), newDocData).catch((err) => {
      console.error('[ExpensesContext] Error al agregar gasto en Firestore:', err);
    });

    return {
      title,
      amount,
      category,
      notes,
      createdAt: new Date().toISOString(),
      descripcion: title,
      monto: amount,
      categoria: category,
      notas: notes,
      fecha: new Date().toISOString(),
    };
  };

  // 4. Baja de gasto con deleteDoc() en Firestore
  const removeExpense = (id) => {
    if (!id) return;
    deleteDoc(doc(db, 'expenses', String(id))).catch((err) => {
      console.error('[ExpensesContext] Error al eliminar gasto en Firestore:', err);
    });
  };

  const updateSettings = (newSettings) => {
    setSettings((prev) => ({
      ...prev,
      ...(typeof newSettings === 'function' ? newSettings(prev) : newSettings),
    }));
  };

  const resetExpenses = (newExpenses = []) => {
    setExpenses(newExpenses);
  };

  return (
    <ExpensesContext.Provider
      value={{
        expenses,
        isLoaded,
        addExpense,
        removeExpense,
        settings,
        updateSettings,
        resetExpenses,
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
