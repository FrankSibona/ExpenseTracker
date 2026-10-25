import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

export default function NewExpenseModal({ isOpen, onClose, onAddExpense }) {
  const [nombre, setNombre] = useState('');
  const [monto, setMonto] = useState('');
  const [categoria, setCategoria] = useState('');
  const dialogRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      if (dialogRef.current && !dialogRef.current.open) {
        dialogRef.current.showModal?.();
      }
    } else {
      document.body.style.overflow = '';
      if (dialogRef.current && dialogRef.current.open) {
        dialogRef.current.close?.();
      }
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleGuardar = (e) => {
    e.preventDefault();
    if (!nombre.trim() || !monto.trim()) {
      alert('Por favor ingresa al menos el nombre y el monto del gasto.');
      return;
    }

    const newExpense = {
      id: Date.now().toString(),
      descripcion: nombre.trim(),
      monto: parseFloat(monto),
      categoria: categoria.trim() || 'General',
      fecha: new Date().toISOString().split('T')[0],
    };

    if (onAddExpense) {
      onAddExpense(newExpense);
    }

    setNombre('');
    setMonto('');
    setCategoria('');
    onClose();
  };

  const modalRoot = document.getElementById('modal-root') || document.body;

  return createPortal(
    <div className="rn-modal-backdrop" onClick={onClose}>
      <dialog
        ref={dialogRef}
        className="rn-modal-dialog"
        onClick={(e) => e.stopPropagation()}
        open
      >
        {/* Header Icon Container matching Sprint 1 */}
        <div className="rn-modal-header-icon">
          {/* card-outline icon */}
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#1e293b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="5" width="20" height="14" rx="2" />
            <line x1="2" y1="10" x2="22" y2="10" />
          </svg>
        </div>

        <h2 className="rn-modal-title">Nuevo Gasto</h2>
        <p className="rn-modal-subtitle">Ingresa los detalles para tu registro</p>

        <form onSubmit={handleGuardar}>
          {/* Campo Nombre / Descripción */}
          <div className="rn-input-group">
            <label htmlFor="input-nombre" className="rn-input-label">Descripción / Comercio</label>
            <div className="rn-input-wrapper">
              {/* pricetag-outline icon */}
              <svg className="rn-field-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z" />
                <path d="M7 7h.01" />
              </svg>
              <input
                id="input-nombre"
                className="rn-text-input"
                type="text"
                placeholder="Ej. Supermercado Coto"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                autoFocus
                required
              />
            </div>
          </div>

          {/* Campo Monto */}
          <div className="rn-input-group">
            <label htmlFor="input-monto" className="rn-input-label">Monto</label>
            <div className="rn-input-wrapper">
              {/* cash-outline icon */}
              <svg className="rn-field-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="6" width="20" height="12" rx="2" />
                <circle cx="12" cy="12" r="2" />
                <path d="M6 12h.01M18 12h.01" />
              </svg>
              <input
                id="input-monto"
                className="rn-text-input"
                type="number"
                step="any"
                inputMode="decimal"
                placeholder="Ej. 25000"
                value={monto}
                onChange={(e) => setMonto(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Campo Categoría */}
          <div className="rn-input-group">
            <label htmlFor="input-categoria" className="rn-input-label">Categoría</label>
            <div className="rn-input-wrapper">
              {/* folder-outline icon */}
              <svg className="rn-field-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z" />
              </svg>
              <input
                id="input-categoria"
                className="rn-text-input"
                type="text"
                placeholder="Ej. Comida, Transporte, Servicios"
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
              />
            </div>
          </div>

          {/* Botón Guardar */}
          <button type="submit" className="rn-modal-primary-btn">
            {/* checkmark-circle-outline icon */}
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 8 }}>
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
            <span>Guardar Gasto</span>
          </button>

          {/* Botón Cancelar */}
          <button type="button" className="rn-modal-secondary-btn" onClick={onClose}>
            Cancelar
          </button>
        </form>
      </dialog>
    </div>,
    modalRoot
  );
}
