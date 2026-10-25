import React from 'react';
import { CATEGORIES } from '../data/mockExpenses';

export default function CategoryBadge({ categoria }) {
  if (!categoria) return null;

  const found = CATEGORIES.find(
    (c) => c.name.toLowerCase() === categoria.toLowerCase()
  );

  const style = found
    ? {
        backgroundColor: found.bg,
        color: found.text,
        border: `1px solid ${found.color}40`,
      }
    : {
        backgroundColor: '#f1f5f9',
        color: '#475569',
        border: '1px solid #cbd5e1',
      };

  return (
    <span className="category-badge" style={style}>
      {categoria}
    </span>
  );
}
