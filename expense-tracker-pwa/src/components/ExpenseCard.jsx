import React from 'react';
import { Link } from 'react-router-dom';
import CategoryBadge from './CategoryBadge';
import { CATEGORIES } from '../data/mockExpenses';

// Category icons map (SVG icons)
function CategoryIcon({ categoryName }) {
  const found = CATEGORIES.find(
    (c) => c.name.toLowerCase() === (categoryName || '').toLowerCase()
  );

  const bg = found ? found.bg : '#f1f5f9';
  const color = found ? found.text : '#475569';

  return (
    <div className="expense-icon-badge" style={{ backgroundColor: bg, color }}>
      {categoryName === 'Comida' && '🍽️'}
      {categoryName === 'Transporte' && '🚗'}
      {categoryName === 'Servicios' && '⚡'}
      {categoryName === 'Salud' && '💊'}
      {categoryName === 'Entretenimiento' && '🎮'}
      {!['Comida', 'Transporte', 'Servicios', 'Salud', 'Entretenimiento'].includes(categoryName) && '🏷️'}
    </div>
  );
}

export default function ExpenseCard({ expense }) {
  const { id, descripcion, monto, categoria } = expense;

  return (
    <Link to={`/expenses/${id}`} className="expense-card">
      <CategoryIcon categoryName={categoria} />
      <div className="expense-info">
        <span className="expense-description">{descripcion}</span>
        <CategoryBadge categoria={categoria} />
      </div>
      <span className="expense-amount">
        -${Number(monto).toLocaleString('es-AR')}
      </span>
    </Link>
  );
}
