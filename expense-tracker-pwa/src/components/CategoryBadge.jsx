import React from 'react';
import { CATEGORY_STYLES, DEFAULT_CATEGORY_STYLE } from '../data/mockExpenses';

export default function CategoryBadge({ categoria }) {
  if (!categoria) return null;

  const categoryTheme = CATEGORY_STYLES[categoria] || DEFAULT_CATEGORY_STYLE;

  return (
    <div className="rn-badge" style={{ backgroundColor: categoryTheme.bg }}>
      <span className="rn-badge-text" style={{ color: categoryTheme.text }}>
        {categoria}
      </span>
    </div>
  );
}
