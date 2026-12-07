import React, { useState } from 'react';
import ExpenseCard from '../components/ExpenseCard';
import VirtualExpenseList from '../components/VirtualExpenseList';
import { useExpenses } from '../context/ExpensesContext';

export default function ExpenseListScreen({ onOpenNewExpense }) {
  const { expenses } = useExpenses();
  const [useVirtual, setUseVirtual] = useState(false);
  const listaGastos = expenses || [];
  const totalGastos = listaGastos.reduce((acc, gasto) => acc + Number(gasto.amount ?? gasto.monto ?? 0), 0);

  return (
    <main className="expenses-screen-container fade-in">
      <header className="expenses-header-row">
        <div>
          <h1 className="expenses-title">Listado de Gastos</h1>
          <p className="expenses-subtitle">Tus registros recientes</p>
        </div>
        <button
          type="button"
          className={`toggle-virtual-btn${useVirtual ? ' active' : ''}`}
          onClick={() => setUseVirtual((v) => !v)}
          title={useVirtual ? 'Usando VirtualList — click para volver a Map()' : 'Usando Map() — click para usar VirtualList'}
        >
          {useVirtual ? 'Map()' : 'Virtual'}
        </button>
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
      </header>

      <section className="expenses-list-container" aria-label="Gastos registrados">
        {useVirtual ? (
          <VirtualExpenseList items={listaGastos} />
        ) : listaGastos.length > 0 ? (
          <ul className="expenses-list">
            {listaGastos.map((item) => (
              <li key={item.id} className="expenses-list-item">
                <ExpenseCard expense={item} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="expenses-empty-message">Todavía no registraste gastos.</p>
        )}

        {/* ListFooterComponent Total Card from Sprint 1 */}
        <div className="rn-total-card">
          <div className="rn-total-header-left">
            <div className="rn-total-icon-badge" aria-hidden="true">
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
                {listaGastos.length === 0
                  ? '0 gastos registrados'
                  : `${listaGastos.length} ${listaGastos.length === 1 ? 'gasto registrado' : 'gastos registrados'}`}
              </div>
            </div>
          </div>
          <div className="rn-total-monto">
            ${totalGastos.toLocaleString('es-AR')}
          </div>
        </div>
      </section>
    </main>
  );
}
