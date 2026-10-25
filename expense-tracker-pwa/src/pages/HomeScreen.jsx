import React from 'react';
import { useNavigate } from 'react-router-dom';
import walletDiag from '../assets/undraw_wallet_diag.png';

export default function HomeScreen({ onOpenNewExpense }) {
  const navigate = useNavigate();

  return (
    <div className="home-container fade-in">
      <div className="home-illustration-wrap">
        <img
          src={walletDiag}
          alt="Finanzas personales ilustración"
          className="home-illustration"
        />
      </div>

      <h1 className="home-title">ExpenseTracker</h1>
      <p className="home-subtitle">¡Te damos la bienvenida!</p>

      <div className="home-actions">
        <button
          type="button"
          className="btn-large btn-large-primary"
          onClick={() => navigate('/expenses')}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1-2-1Z" />
            <path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8" />
            <path d="M12 6v12" />
          </svg>
          Ver Listado de Gastos
        </button>

        <button
          type="button"
          className="btn-large btn-large-secondary"
          onClick={onOpenNewExpense}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 8v8" />
            <path d="M8 12h8" />
          </svg>
          Cargar Nuevo Gasto
        </button>
      </div>
    </div>
  );
}
