import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import CategoryBadge from '../components/CategoryBadge';

export default function ExpenseDetailScreen({ expenses }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const expense = (expenses || []).find((e) => String(e.id) === String(id));

  return (
    <div className="fade-in" style={{ padding: '8px 0' }}>
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="btn-secondary"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          padding: '8px 12px',
          borderRadius: '8px',
          marginBottom: 16,
          fontSize: '0.85rem',
        }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="15 18 9 12 15 6"></polyline>
        </svg>
        Volver
      </button>

      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-text-main)', marginBottom: 4 }}>
          Detalle del Gasto
        </h1>
        <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
          Información detallada del registro
        </p>
      </div>

      {expense ? (
        <div
          style={{
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-lg)',
            padding: 24,
            boxShadow: 'var(--shadow-sm)',
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Descripción
            </span>
            <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-text-main)', marginTop: 2 }}>
              {expense.descripcion}
            </div>
          </div>

          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Monto
            </span>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--color-expense)', marginTop: 2 }}>
              -${Number(expense.monto).toLocaleString('es-AR')}
            </div>
          </div>

          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: 6 }}>
              Categoría
            </span>
            <CategoryBadge categoria={expense.categoria} />
          </div>

          {expense.fecha && (
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Fecha
              </span>
              <div style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--color-text-main)', marginTop: 2 }}>
                {expense.fecha}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: 40, color: 'var(--color-text-muted)' }}>
          <p>No se encontró el gasto solicitado.</p>
        </div>
      )}
    </div>
  );
}
