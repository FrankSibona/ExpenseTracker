import React from 'react';
import { Link } from 'react-router-dom';

// Paleta de colores e íconos idénticos al Sprint 1 (Bonus #rn-s1-us7)
export const CATEGORY_STYLES = {
  'Comida': { bg: '#fff4e6', text: '#d97706', border: '#f59e0b', icon: 'restaurant-outline' },
  'Transporte': { bg: '#e0f2fe', text: '#0284c7', border: '#38bdf8', icon: 'car-outline' },
  'Servicios': { bg: '#f3e8ff', text: '#7c3aed', border: '#a855f7', icon: 'flash-outline' },
  'Salud': { bg: '#ecfdf5', text: '#059669', border: '#34d399', icon: 'medkit-outline' },
  'Entretenimiento': { bg: '#fdf2f8', text: '#db2777', border: '#f472b6', icon: 'game-controller-outline' },
};

export const DEFAULT_CATEGORY_STYLE = { bg: '#f1f5f9', text: '#475569', border: '#94a3b8', icon: 'pricetag-outline' };

function CategoryVectorIcon({ iconName, color }) {
  if (iconName === 'restaurant-outline') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 2v8a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2V2" />
        <path d="M15 12v10" />
        <path d="M6 2v20" />
        <path d="M6 7h4a2 2 0 0 0 2-2V2H6v5z" />
      </svg>
    );
  }
  if (iconName === 'car-outline') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9C2.1 11.2 2 11.6 2 12v4c0 .6.4 1 1 1h2" />
        <circle cx="7" cy="17" r="2" />
        <path d="M9 17h6" />
        <circle cx="17" cy="17" r="2" />
      </svg>
    );
  }
  if (iconName === 'flash-outline') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
      </svg>
    );
  }
  if (iconName === 'medkit-outline') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
        <line x1="12" y1="11" x2="12" y2="17" />
        <line x1="9" y1="14" x2="15" y2="14" />
      </svg>
    );
  }
  if (iconName === 'game-controller-outline') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="6" y1="12" x2="10" y2="12" />
        <line x1="8" y1="10" x2="8" y2="14" />
        <line x1="15" y1="13" x2="15.01" y2="13" />
        <line x1="18" y1="11" x2="18.01" y2="11" />
        <rect x="2" y="6" width="20" height="12" rx="6" />
      </svg>
    );
  }
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z" />
      <path d="M7 7h.01" />
    </svg>
  );
}

export default function ExpenseCard({ expense }) {
  const { id, descripcion, monto, categoria } = expense;
  const categoryTheme = (categoria && CATEGORY_STYLES[categoria]) || DEFAULT_CATEGORY_STYLE;

  return (
    <Link to={`/expenses/${id}`} className="rn-card">
      <div className="rn-icon-container" style={{ backgroundColor: categoryTheme.bg }}>
        <CategoryVectorIcon iconName={categoryTheme.icon} color={categoryTheme.text} />
      </div>

      <div className="rn-info-container">
        <div className="rn-descripcion">{descripcion}</div>
        {categoria ? (
          <div className="rn-badge" style={{ backgroundColor: categoryTheme.bg }}>
            <span className="rn-badge-text" style={{ color: categoryTheme.text }}>
              {categoria}
            </span>
          </div>
        ) : null}
      </div>

      <div className="rn-monto">-${Number(monto).toLocaleString('es-AR')}</div>
    </Link>
  );
}
