import React, { createContext, useContext, useState } from 'react';

const ExpensesContext = createContext(null);

export function ExpensesProvider({ children }) {
  const [expenses, setExpenses] = useState([]);
  const [isLoaded] = useState(true);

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

  return (
    <ExpensesContext.Provider
      value={{
        expenses,
        isLoaded,
        addExpense,
        removeExpense,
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
