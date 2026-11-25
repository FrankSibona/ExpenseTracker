import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import CategoryBadge from '../components/CategoryBadge';
import { useExpenses } from '../context/ExpensesContext';
import { CATEGORY_STYLES, DEFAULT_CATEGORY_STYLE } from '../data/categories';

function DetailCategoryIcon({ iconName }) {
  if (iconName === 'restaurant-outline') {
    return (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 2v8a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2V2" />
        <path d="M15 12v10" />
        <path d="M6 2v20" />
        <path d="M6 7h4a2 2 0 0 0 2-2V2H6v5z" />
      </svg>
    );
  }
  if (iconName === 'car-outline') {
    return (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9C2.1 11.2 2 11.6 2 12v4c0 .6.4 1 1 1h2" />
        <circle cx="7" cy="17" r="2" />
        <path d="M9 17h6" />
        <circle cx="17" cy="17" r="2" />
      </svg>
    );
  }
  if (iconName === 'flash-outline') {
    return (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
      </svg>
    );
  }
  if (iconName === 'medkit-outline') {
    return (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
        <line x1="12" y1="11" x2="12" y2="17" />
        <line x1="9" y1="14" x2="15" y2="14" />
      </svg>
    );
  }
  if (iconName === 'game-controller-outline') {
    return (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="6" y1="12" x2="10" y2="12" />
        <line x1="8" y1="10" x2="8" y2="14" />
        <line x1="15" y1="13" x2="15.01" y2="13" />
        <line x1="18" y1="11" x2="18.01" y2="11" />
        <rect x="2" y="6" width="20" height="12" rx="6" />
      </svg>
    );
  }
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z" />
      <path d="M7 7h.01" />
    </svg>
  );
}

function formatExpenseDate(fechaStr) {
  if (!fechaStr) return 'Sin fecha registrada';
  try {
    const d = new Date(fechaStr);
    if (!isNaN(d.getTime())) {
      const day = String(d.getDate()).padStart(2, '0');
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const year = d.getFullYear();
      return `${day}/${month}/${year}`;
    }
  } catch {
    // fallback
  }
  const parts = String(fechaStr).split('T')[0].split('-');
  if (parts.length === 3) {
    const [year, month, day] = parts;
    return `${day}/${month}/${year}`;
  }
  return fechaStr;
}

export default function ExpenseDetailScreen() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { expenses, removeExpense } = useExpenses();

  const expense = (expenses || []).find((e) => String(e.id) === String(id));

  const handleGoBack = () => {
    if (window.history.state && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      navigate('/expenses');
    }
  };

  const handleDelete = () => {
    if (!expense) return;
    const confirmed = window.confirm('¿Estás seguro de que querés eliminar este gasto?');
    if (confirmed) {
      removeExpense(expense.id);
      navigate('/expenses', { replace: true });
    }
  };

  const title = expense?.title || expense?.descripcion;
  const amount = Number(expense?.amount ?? expense?.monto ?? 0);
  const category = expense?.category || expense?.categoria;
  const notes = expense?.notes ?? expense?.notas;
  const createdAt = expense?.createdAt || expense?.fecha;

  const categoryTheme =
    (category && CATEGORY_STYLES[category]) || DEFAULT_CATEGORY_STYLE;

  return (
    <main className="expense-detail-screen fade-in">
      <header className="expense-detail-topbar">
        <button
          type="button"
          onClick={handleGoBack}
          className="rn-back-button"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 6 }}>
            <polyline points="15 18 9 12 15 6" />
          </svg>
          <span>Volver</span>
        </button>
      </header>

      {expense ? (
        <article className="expense-detail-card" aria-labelledby="detail-expense-heading">
          <div className="expense-detail-hero">
            <div
              className="expense-detail-icon-badge"
              style={{ backgroundColor: categoryTheme.bg, color: categoryTheme.text }}
              aria-hidden="true"
            >
              <DetailCategoryIcon iconName={categoryTheme.icon} />
            </div>
            <h1 id="detail-expense-heading" className="expense-detail-title">
              {title}
            </h1>
            <p className="expense-detail-amount">
              -${amount.toLocaleString('es-AR')}
            </p>
            <CategoryBadge categoria={category} />
          </div>

          <hr className="expense-detail-divider" />

          <dl className="expense-detail-meta">
            <div className="expense-detail-row">
              <dt className="expense-detail-label">Descripción</dt>
              <dd className="expense-detail-value">{title}</dd>
            </div>

            <div className="expense-detail-row">
              <dt className="expense-detail-label">Monto</dt>
              <dd className="expense-detail-value expense-detail-value-amount">
                ${amount.toLocaleString('es-AR')}
              </dd>
            </div>

            <div className="expense-detail-row">
              <dt className="expense-detail-label">Categoría</dt>
              <dd className="expense-detail-value">
                <CategoryBadge categoria={category || 'General'} />
              </dd>
            </div>

            <div className="expense-detail-row">
              <dt className="expense-detail-label">Fecha</dt>
              <dd className="expense-detail-value">
                <time dateTime={createdAt}>{formatExpenseDate(createdAt)}</time>
              </dd>
            </div>

            <div className="expense-detail-row expense-detail-row-notes">
              <dt className="expense-detail-label">Notas</dt>
              <dd className="expense-detail-notes">
                {notes && notes.trim()
                  ? notes
                  : 'Sin notas adicionales registradas para este movimiento.'}
              </dd>
            </div>
          </dl>

          {/* Botón Eliminar gasto con confirmación */}
          <div className="expense-detail-actions">
            <button
              type="button"
              onClick={handleDelete}
              className="expense-detail-delete-btn"
              aria-label="Eliminar gasto"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 8 }}>
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                <line x1="10" y1="11" x2="10" y2="17" />
                <line x1="14" y1="11" x2="14" y2="17" />
              </svg>
              <span>Eliminar Gasto</span>
            </button>
          </div>
        </article>
      ) : (
        <section className="expense-not-found" role="alert">
          <div className="expense-not-found-icon" aria-hidden="true">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <h1 className="expense-not-found-title">Gasto no encontrado</h1>
          <p className="expense-not-found-text">
            No encontramos ningún gasto con el identificador <strong>#{id}</strong>. Es posible que el enlace sea incorrecto o que el registro ya haya sido eliminado.
          </p>
          <Link to="/expenses" className="expense-not-found-btn">
            Ver Listado de Gastos
          </Link>
        </section>
      )}
    </main>
  );
}
