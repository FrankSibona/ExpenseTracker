import React, { useState, useEffect } from 'react';
import AppRouter from './router/AppRouter';
import NewExpenseModal from './components/NewExpenseModal';
import './styles/main.css';
import './styles/layout.css';
import './styles/components.css';

export default function App() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleOpenModal = () => setIsModalOpen(true);
  const handleCloseModal = () => setIsModalOpen(false);

  // Close modal cleanly if user triggers browser/OS Back navigation while modal is open
  useEffect(() => {
    const handlePopState = () => {
      setIsModalOpen(false);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  return (
    <>
      <AppRouter onOpenNewExpense={handleOpenModal} />
      <NewExpenseModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />
    </>
  );
}
