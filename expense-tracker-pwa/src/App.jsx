import React, { useState } from 'react';
import AppRouter from './router/AppRouter';
import NewExpenseModal from './components/NewExpenseModal';
import { mockExpenses } from './data/mockExpenses';
import './styles/main.css';
import './styles/layout.css';
import './styles/components.css';

export default function App() {
  const [expenses, setExpenses] = useState(mockExpenses);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleOpenModal = () => setIsModalOpen(true);
  const handleCloseModal = () => setIsModalOpen(false);

  const handleAddExpense = (newExpense) => {
    setExpenses((prev) => [newExpense, ...prev]);
  };

  return (
    <>
      <AppRouter
        expenses={expenses}
        onOpenNewExpense={handleOpenModal}
      />
      <NewExpenseModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onAddExpense={handleAddExpense}
      />
    </>
  );
}
