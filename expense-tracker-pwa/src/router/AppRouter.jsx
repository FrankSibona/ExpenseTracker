import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import HomeScreen from '../pages/HomeScreen';
import ExpenseListScreen from '../pages/ExpenseListScreen';
import ExpenseDetailScreen from '../pages/ExpenseDetailScreen';
import SettingsScreen from '../pages/SettingsScreen';

export default function AppRouter({ onOpenNewExpense }) {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route
          index
          element={<HomeScreen onOpenNewExpense={onOpenNewExpense} />}
        />
        <Route
          path="expenses"
          element={<ExpenseListScreen onOpenNewExpense={onOpenNewExpense} />}
        />
        <Route
          path="expenses/:id"
          element={<ExpenseDetailScreen />}
        />
        <Route
          path="settings"
          element={<SettingsScreen onOpenNewExpense={onOpenNewExpense} />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
