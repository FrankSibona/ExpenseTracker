import React from 'react';
import { CATEGORY_STYLES, DEFAULT_CATEGORY_STYLE } from '../data/categories';

export default function CategoryBadge({ categoria, category }) {
  const cat = category || categoria;
  if (!cat) return null;

  const categoryTheme = CATEGORY_STYLES[cat] || DEFAULT_CATEGORY_STYLE;

  return (
    <div className="rn-badge" style={{ backgroundColor: categoryTheme.bg }}>
      <span className="rn-badge-text" style={{ color: categoryTheme.text }}>
        {cat}
      </span>
    </div>
  );
}
