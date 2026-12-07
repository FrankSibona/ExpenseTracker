import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { CATEGORIES } from '../data/categories';
import { useExpenses } from '../context/ExpensesContext';

export default function NewExpenseModal({ isOpen, onClose, onAddExpense }) {
  const { addExpense } = useExpenses();
  const [nombre, setNombre] = useState('');
  const [monto, setMonto] = useState('');
  const [categoria, setCategoria] = useState(CATEGORIES[0].name);
  const [notas, setNotas] = useState('');
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      document.body.style.overflow = 'hidden';
      if (!dialog.open) {
        dialog.showModal();
      }
    } else {
      document.body.style.overflow = '';
      if (dialog.open) {
        dialog.close();
      }
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleBackdropClick = (e) => {
    if (e.target === dialogRef.current) {
      handleCancelClick();
    }
  };

  const handleCancelClick = () => {
    if (dialogRef.current?.open) {
      dialogRef.current.close();
    } else {
      onClose?.();
    }
  };

  const handleGuardar = (e) => {
    e.preventDefault();
    const nombreLimpio = nombre.trim();
    const montoNormalizado = String(monto).replace(',', '.').trim();
    const montoNumerico = parseFloat(montoNormalizado);

    // Validación: nombre no vacío y monto mayor a cero
    if (!nombreLimpio) {
      alert('Por favor ingresa un nombre para el gasto.');
      return;
    }

    if (!Number.isFinite(montoNumerico) || montoNumerico <= 0) {
      alert('Por favor ingresa un monto válido mayor a 0.');
      return;
    }

    const newExpenseData = {
      title: nombreLimpio,
      amount: montoNumerico, // monto se guarda como número
      category: categoria || CATEGORIES[0].name,
      notes: notas.trim(),
      createdAt: new Date().toISOString(),
    };

    // Llamada a addExpense del Context
    const createdExpense = addExpense(newExpenseData);
    if (onAddExpense) {
      onAddExpense(createdExpense);
    }

    // Limpieza de campos
    setNombre('');
    setMonto('');
    setNotas('');
    setCategoria(CATEGORIES[0].name);
    handleCancelClick();
  };

  const modalRoot = document.getElementById('modal-root') || document.body;

  return createPortal(
    <dialog
      ref={dialogRef}
      id="new-expense-modal"
      className="rn-modal-dialog"
      aria-labelledby="modal-expense-title"
      onClose={onClose}
      onClick={handleBackdropClick}
    >
      <div className="rn-modal-sheet-content">
        <div className="rn-modal-handle" aria-hidden="true" />

        {/* Header Icon Container matching Sprint 1 */}
        <div className="rn-modal-header-icon">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#1e293b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="5" width="20" height="14" rx="2" />
            <line x1="2" y1="10" x2="22" y2="10" />
          </svg>
        </div>

        <h2 id="modal-expense-title" className="rn-modal-title">Nuevo Gasto</h2>
        <p className="rn-modal-subtitle">Ingresa los detalles para tu registro</p>

        <form onSubmit={handleGuardar}>
          {/* Campo Nombre del gasto */}
          <div className="rn-input-group">
            <label htmlFor="input-nombre" className="rn-input-label">Nombre del gasto</label>
            <div className="rn-input-wrapper">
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
                required
              />
            </div>
          </div>

          {/* Campo Monto */}
          <div className="rn-input-group">
            <label htmlFor="input-monto" className="rn-input-label">Monto</label>
            <div className="rn-input-wrapper">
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
                min="0.01"
                inputMode="decimal"
                placeholder="Ej. 25000"
                value={monto}
                onChange={(e) => setMonto(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Selección de Categoría mediante botones tipo chip */}
          <div className="rn-input-group">
            <span id="label-categoria" className="rn-input-label">Categoría</span>
            <div className="rn-category-chips" role="group" aria-labelledby="label-categoria">
              {CATEGORIES.map((cat) => {
                const isSelected = categoria === cat.name;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    className={`rn-category-chip ${isSelected ? 'selected' : ''}`}
                    aria-pressed={isSelected}
                    onClick={() => setCategoria(cat.name)}
                    style={
                      isSelected
                        ? {
                            backgroundColor: cat.bg,
                            color: cat.text,
                            borderColor: cat.color,
                          }
                        : undefined
                    }
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Campo Notas (opcional) */}
          <div className="rn-input-group">
            <label htmlFor="input-notas" className="rn-input-label">Notas (opcional)</label>
            <div className="rn-input-wrapper">
              <svg className="rn-field-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
              </svg>
              <input
                id="input-notas"
                className="rn-text-input"
                type="text"
                placeholder="Ej. Compra semanal de alimentos"
                value={notas}
                onChange={(e) => setNotas(e.target.value)}
              />
            </div>
          </div>

          {/* Botón Guardar */}
          <button type="submit" className="rn-modal-primary-btn">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 8 }}>
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
            <span>Guardar</span>
          </button>

          {/* Botón Cancelar */}
          <button type="button" className="rn-modal-secondary-btn" onClick={handleCancelClick}>
            Cancelar
          </button>
        </form>
      </div>
    </dialog>,
    modalRoot
  );
}
