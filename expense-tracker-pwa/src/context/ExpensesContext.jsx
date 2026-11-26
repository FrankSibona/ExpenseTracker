import React, { createContext, useContext, useState, useEffect } from 'react';

// Claves de almacenamiento compartidas con React Native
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

// Lectura síncrona segura con try/catch para inicializar useState
function loadStoredExpenses() {
  try {
    const raw = localStorage.getItem(EXPENSES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('[ExpensesContext] Error al leer gastos de localStorage, inicializando vacío:', err);
    return [];
  }
}

function loadStoredSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? { ...DEFAULT_SETTINGS, ...parsed } : DEFAULT_SETTINGS;
  } catch (err) {
    console.error('[ExpensesContext] Error al leer ajustes de localStorage, inicializando por defecto:', err);
    return DEFAULT_SETTINGS;
  }
}

const ExpensesContext = createContext(null);

export function ExpensesProvider({ children }) {
  // Inicialización síncrona: evita el render vacío inicial
  const [expenses, setExpenses] = useState(() => loadStoredExpenses());
  const [settings, setSettings] = useState(() => loadStoredSettings());
  const [isLoaded] = useState(true);

  // Persistir gastos en localStorage ante cada cambio
  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem(EXPENSES_STORAGE_KEY, JSON.stringify(expenses));
    } catch (err) {
      console.error('[ExpensesContext] Error al guardar gastos en localStorage:', err);
    }
  }, [expenses, isLoaded]);

  // Persistir ajustes en localStorage ante cada cambio
  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch (err) {
      console.error('[ExpensesContext] Error al guardar ajustes en localStorage:', err);
    }
  }, [settings, isLoaded]);

  const addExpense = (data) => {
    const title = (data.title || data.descripcion || '').trim();
    const amount = Number(data.amount ?? data.monto ?? 0);
    const category = data.category || data.categoria || 'Alimentación';
    const notes = (data.notes ?? data.notas ?? '').trim();
    const createdAt = data.createdAt || data.fecha || new Date().toISOString();

    const newExpense = {
      id: data.id || Math.random().toString(36).substring(2, 9),
      title,
      amount,
      category,
      notes,
      createdAt,
      // Alias para compatibilidad total con vistas existentes
      descripcion: title,
      monto: amount,
      categoria: category,
      notas: notes,
      fecha: createdAt,
    };

    setExpenses((prev) => [newExpense, ...prev]);
    return newExpense;
  };

  const removeExpense = (id) => {
    setExpenses((prev) => prev.filter((item) => String(item.id) !== String(id)));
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
