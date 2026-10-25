import React from 'react';
import ExpenseCard from '../components/ExpenseCard';

export default function ExpensesScreen({ expenses, onOpenNewExpense }) {
  const totalGastos = (expenses || []).reduce((acc, gasto) => acc + Number(gasto.monto), 0);

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--color-text-main)', marginBottom: 4 }}>
            Listado de Gastos
          </h1>
          <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
            Tus registros recientes
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenNewExpense}
          className="btn-primary"
          style={{ padding: '8px 14px', borderRadius: '10px', fontSize: '0.85rem' }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          Nuevo
        </button>
      </div>

      <div className="expenses-list">
        {(expenses || []).map((item) => (
          <ExpenseCard key={item.id} expense={item} />
        ))}
      </div>

      <div className="total-summary-card">
        <div className="total-summary-left">
          <div className="total-icon-badge">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
              <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
              <path d="M18 12a2 2 0 0 0 0 4h4v-4Z" />
            </svg>
          </div>
          <div>
            <div className="total-summary-label">Total Acumulado</div>
            <div className="total-summary-count">
              {expenses.length} {expenses.length === 1 ? 'gasto registrado' : 'gastos registrados'}
            </div>
          </div>
        </div>
        <div className="total-summary-amount">
          ${totalGastos.toLocaleString('es-AR')}
        </div>
      </div>
    </div>
  );
}
