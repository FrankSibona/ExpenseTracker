import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import HomeScreen from '../pages/HomeScreen';
import ExpenseListScreen from '../pages/ExpenseListScreen';
import ExpenseDetailScreen from '../pages/ExpenseDetailScreen';
import SettingsScreen from '../pages/SettingsScreen';

export default function AppRouter({ expenses, onOpenNewExpense, onResetExpenses }) {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route
          index
          element={
            <HomeScreen
              expenses={expenses}
              onOpenNewExpense={onOpenNewExpense}
            />
          }
        />
        <Route
          path="expenses"
          element={
            <ExpenseListScreen
              expenses={expenses}
              onOpenNewExpense={onOpenNewExpense}
            />
          }
        />
        <Route
          path="expenses/:id"
          element={<ExpenseDetailScreen expenses={expenses} />}
        />
        <Route
          path="settings"
          element={
            <SettingsScreen
              expenses={expenses}
              onOpenNewExpense={onOpenNewExpense}
              onResetExpenses={onResetExpenses}
            />
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
