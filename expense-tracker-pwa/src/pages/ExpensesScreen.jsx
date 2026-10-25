import React from 'react';
import ExpenseCard from '../components/ExpenseCard';

export default function ExpensesScreen({ expenses, onOpenNewExpense }) {
  const totalGastos = (expenses || []).reduce((acc, gasto) => acc + Number(gasto.monto), 0);

  return (
    <div className="expenses-screen-container fade-in">
      <div className="expenses-header-row">
        <div>
          <h1 className="expenses-title">Listado de Gastos</h1>
          <p className="expenses-subtitle">Tus registros recientes</p>
        </div>
        <button
          type="button"
          className="rn-add-button"
          onClick={onOpenNewExpense}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 4 }}>
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          <span className="rn-add-button-text">Nuevo</span>
        </button>
      </div>

      <div className="expenses-list-container">
        {(expenses || []).map((item) => (
          <ExpenseCard key={item.id} expense={item} />
        ))}

        {/* ListFooterComponent Total Card from Sprint 1 */}
        <div className="rn-total-card">
          <div className="rn-total-header-left">
            <div className="rn-total-icon-badge">
              {/* wallet-outline icon */}
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
                <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
                <path d="M18 12a2 2 0 0 0 0 4h4v-4Z" />
              </svg>
            </div>
            <div>
              <div className="rn-total-label">Total Acumulado</div>
              <div className="rn-total-count">
                {expenses.length} {expenses.length === 1 ? 'gasto registrado' : 'gastos registrados'}
              </div>
            </div>
          </div>
          <div className="rn-total-monto">
            ${totalGastos.toLocaleString('es-AR')}
          </div>
        </div>
      </div>
    </div>
  );
}
