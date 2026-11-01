/**
 * VirtualExpenseList.jsx
 * ---------------------------------------------------------------------------
 * Implementa virtualización de lista con TanStack Virtual (useVirtualizer).
 *
 * ¿Por qué virtualizar en lugar de usar .map()?
 * -----------------------------------------------
 * Con .map() React crea UN nodo DOM por cada elemento del array. Si la lista
 * tiene 1000 gastos, el navegador monta 1000 nodos aunque el usuario solo vea
 * ~10. Esto implica:
 *   - Mayor uso de memoria y tiempo de renderizado inicial.
 *   - Scroll más lento por el trabajo del layout engine.
 *
 * Con useVirtualizer solo se renderizan los ítems que están (o están a punto
 * de estar) visibles en el viewport. El resto existe únicamente como "espacio"
 * en el contenedor mediante `padding`. Esto mantiene el DOM mínimo (~10-20
 * nodos) sin importar cuántos elementos tenga el array, logrando:
 *   - Renderizado inicial casi instantáneo.
 *   - Scroll fluido a 60fps incluso con decenas de miles de ítems.
 * ---------------------------------------------------------------------------
 */

import React, { useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import ExpenseCard from './ExpenseCard';

const ITEM_HEIGHT = 88; // altura estimada de cada ExpenseCard en px

export default function VirtualExpenseList({ items = [], onSelectItem }) {
  const parentRef = useRef(null);

  const rowVirtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => ITEM_HEIGHT,
    overscan: 5, // cuántos ítems extra renderizar fuera del viewport
  });

  if (items.length === 0) {
    return <p className="expenses-empty-message">Aún no hay gastos registrados.</p>;
  }

  return (
    /* Viewport del virtualizador: scroll container con altura fija */
    <div
      ref={parentRef}
      style={{
        height: 'calc(100vh - 220px)',
        overflowY: 'auto',
        width: '100%',
      }}
    >
      {/* Contenedor con altura total "virtual" para que el scrollbar sea correcto */}
      <div
        style={{
          height: `${rowVirtualizer.getTotalSize()}px`,
          width: '100%',
          position: 'relative',
        }}
      >
        {rowVirtualizer.getVirtualItems().map((virtualItem) => {
          const expense = items[virtualItem.index];
          return (
            <div
              key={virtualItem.key}
              data-index={virtualItem.index}
              ref={rowVirtualizer.measureElement}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                transform: `translateY(${virtualItem.start}px)`,
                padding: '4px 0',
              }}
              onClick={() => onSelectItem && onSelectItem(expense)}
            >
              <ExpenseCard expense={expense} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
