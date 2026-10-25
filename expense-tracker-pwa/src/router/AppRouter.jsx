import React from 'react';
import { Routes, Route } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import HomeScreen from '../pages/HomeScreen';
import ExpensesScreen from '../pages/ExpensesScreen';
import ExpenseDetailScreen from '../pages/ExpenseDetailScreen';
import SettingsScreen from '../pages/SettingsScreen';

export default function AppRouter({ expenses, onOpenNewExpense }) {
  return (
    <Routes>
      <Route element={<MainLayout onOpenNewExpense={onOpenNewExpense} />}>
        <Route index element={<HomeScreen onOpenNewExpense={onOpenNewExpense} />} />
        <Route
          path="expenses"
          element={
            <ExpensesScreen
              expenses={expenses}
              onOpenNewExpense={onOpenNewExpense}
            />
          }
        />
        <Route
          path="expenses/:id"
          element={<ExpenseDetailScreen expenses={expenses} />}
        />
        <Route path="settings" element={<SettingsScreen />} />
      </Route>
    </Routes>
  );
}
