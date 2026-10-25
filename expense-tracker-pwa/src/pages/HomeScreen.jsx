import React from 'react';
import { useNavigate } from 'react-router-dom';
import walletDiag from '../assets/undraw_wallet_diag.png';

export default function HomeScreen({ onOpenNewExpense }) {
  const navigate = useNavigate();

  return (
    <div className="home-screen-container fade-in">
      {/* Ilustración desde assets (Bonus #rn-s1-us7) */}
      <div className="home-image-container">
        <img
          src={walletDiag}
          alt="ExpenseTracker ilustración"
          className="home-illustration-img"
        />
      </div>

      {/* Nombre de la app */}
      <h1 className="home-screen-title">ExpenseTracker</h1>

      {/* Mensaje de bienvenida */}
      <p className="home-screen-subtitle">¡Te damos la bienvenida!</p>

      {/* Botones de navegación para la US6 */}
      <div className="home-button-container">
        <button
          type="button"
          className="rn-primary-button"
          onClick={() => navigate('/expenses')}
        >
          {/* receipt-outline icon */}
          <svg className="rn-button-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1-2-1Z" />
            <path d="M16 8H8" />
            <path d="M16 12H8" />
            <path d="M13 16H8" />
          </svg>
          <span className="rn-primary-button-text">Ver Listado de Gastos</span>
        </button>

        <button
          type="button"
          className="rn-secondary-button"
          onClick={onOpenNewExpense}
        >
          {/* add-circle-outline icon */}
          <svg className="rn-button-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1e293b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="16" />
            <line x1="8" y1="12" x2="16" y2="12" />
          </svg>
          <span className="rn-secondary-button-text">Cargar Nuevo Gasto</span>
        </button>
      </div>
    </div>
  );
}
