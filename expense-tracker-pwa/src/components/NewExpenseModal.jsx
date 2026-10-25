import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { CATEGORIES } from '../data/mockExpenses';

export default function NewExpenseModal({ isOpen, onClose, onAddExpense }) {
  const [descripcion, setDescripcion] = useState('');
  const [monto, setMonto] = useState('');
  const [categoria, setCategoria] = useState('Comida');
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

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!descripcion.trim() || !monto) {
      alert('Por favor ingresa al menos la descripción y el monto del gasto.');
      return;
    }

    const newExpense = {
      id: Date.now().toString(),
      descripcion: descripcion.trim(),
      monto: parseFloat(monto),
      categoria: categoria || 'General',
      fecha: new Date().toISOString().split('T')[0],
    };

    if (onAddExpense) {
      onAddExpense(newExpense);
    }

    setDescripcion('');
    setMonto('');
    setCategoria('Comida');
    onClose();
  };

  const modalRoot = document.getElementById('modal-root') || document.body;

  return createPortal(
    <div className="modal-backdrop" onClick={onClose}>
      <dialog
        ref={dialogRef}
        className="modal-dialog"
        onClick={(e) => e.stopPropagation()}
        open
      >
        <div className="modal-header">
          <div className="modal-title-group">
            <h2 className="modal-title">Nuevo Gasto</h2>
            <p className="modal-subtitle">Ingresa los detalles para tu registro</p>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Cerrar modal"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label htmlFor="expense-desc" className="form-label">
              Descripción / Comercio
            </label>
            <input
              id="expense-desc"
              type="text"
              placeholder="Ej. Supermercado Coto"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div className="form-group">
            <label htmlFor="expense-amount" className="form-label">
              Monto ($)
            </label>
            <input
              id="expense-amount"
              type="number"
              step="any"
              inputMode="decimal"
              placeholder="0.00"
              value={monto}
              onChange={(e) => setMonto(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="expense-category" className="form-label">
              Categoría
            </label>
            <select
              id="expense-category"
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
            >
              {CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              Guardar Gasto
            </button>
          </div>
        </form>
      </dialog>
    </div>,
    modalRoot
  );
}
