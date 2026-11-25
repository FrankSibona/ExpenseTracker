import React from 'react';
import { Link } from 'react-router-dom';
import { useExpenses } from '../context/ExpensesContext';
import walletDiag from '../assets/undraw_wallet_diag.png';
import '../styles/HomeScreen.css';

export default function HomeScreen({ onOpenNewExpense }) {
  const { expenses } = useExpenses();
  const listaGastos = expenses || [];
  const total = listaGastos.reduce((acc, curr) => acc + Number(curr.amount ?? curr.monto ?? 0), 0);

  return (
    <div className="home-screen fade-in">
      <header className="home-header">
        <div className="home-image-container">
          <img
            src={walletDiag}
            alt="Ilustración de ExpenseTracker"
            className="home-illustration-img"
          />
        </div>
        <h1 className="home-title">ExpenseTracker</h1>
        <p className="home-welcome">¡Te damos la bienvenida!</p>
      </header>

      <main className="home-main">
        <section className="home-description" aria-label="Descripción">
          <p>
            Registrá y consultá tus gastos personales cotidianos de forma rápida, clara y ordenada.
          </p>
        </section>

        <section className="home-summary" aria-label="Resumen general">
          <div className="home-summary-header">
            <div className="home-summary-icon" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
                <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
                <path d="M18 12a2 2 0 0 0 0 4h4v-4Z" />
              </svg>
            </div>
            <div className="home-summary-texts">
              <h2 className="home-summary-title">Resumen registrado</h2>
              <p className="home-summary-movements">
                {listaGastos.length > 0 ? (
                  `${listaGastos.length} ${listaGastos.length === 1 ? 'movimiento registrado' : 'movimientos registrados'}`
                ) : (
                  'Todavía no registraste gastos'
                )}
              </p>
            </div>
          </div>
          <p className="home-summary-total">${total.toLocaleString('es-AR')}</p>
        </section>

        {listaGastos.length === 0 && (
          <div className="home-empty-notice" role="status">
            <p>Todavía no registraste gastos</p>
          </div>
        )}

        <section className="home-actions" aria-label="Accesos rápidos">
          <button
            type="button"
            onClick={onOpenNewExpense}
            className="home-btn-primary"
          >
            <svg className="rn-button-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="16" />
              <line x1="8" y1="12" x2="16" y2="12" />
            </svg>
            <span>Registrar Nuevo Gasto</span>
          </button>

          <Link to="/expenses" className="home-btn-secondary">
            <svg className="rn-button-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1-2-1Z" />
              <path d="M16 8H8" />
              <path d="M16 12H8" />
              <path d="M13 16H8" />
            </svg>
            <span>Ver Listado Completo</span>
          </Link>
        </section>
      </main>
    </div>
  );
}
