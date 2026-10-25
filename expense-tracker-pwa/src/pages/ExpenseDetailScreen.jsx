import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import CategoryBadge from '../components/CategoryBadge';

export default function ExpenseDetailScreen({ expenses }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const expense = (expenses || []).find((e) => String(e.id) === String(id));

  return (
    <div className="rn-screen-centered fade-in">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="rn-back-button"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 6 }}>
          <polyline points="15 18 9 12 15 6" />
        </svg>
        <span>Volver</span>
      </button>

      <h1 className="rn-centered-title">Detalle del Gasto</h1>
      <p className="rn-centered-subtitle">Información detallada del registro</p>

      {expense && (
        <div className="rn-card" style={{ width: '100%', marginTop: 16, flexDirection: 'column', alignItems: 'flex-start', gap: 12 }}>
          <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 16, fontWeight: 700, color: '#0f172a' }}>{expense.descripcion}</span>
            <span className="rn-monto">-${Number(expense.monto).toLocaleString('es-AR')}</span>
          </div>
          {expense.categoria && <CategoryBadge categoria={expense.categoria} />}
        </div>
      )}
    </div>
  );
}
