/**
 * mockExpenses.js
 * NOTA: Los datos de ejemplo dejan de ser la fuente de datos de la aplicación (Sprint 3).
 * Este archivo se mantiene únicamente como referencia histórica.
 */
import { CATEGORIES, CATEGORY_STYLES, DEFAULT_CATEGORY_STYLE } from './categories';

export const mockExpenses = [
  {
    id: '1',
    title: 'Supermercado',
    amount: 25000,
    category: 'Alimentación',
    notes: 'Compra semanal de alimentos frescos, lácteos y artículos de limpieza.',
    createdAt: '2026-10-20T12:00:00.000Z',
    // Compatibilidad legacy
    descripcion: 'Supermercado',
    monto: 25000,
    categoria: 'Alimentación',
    fecha: '2026-10-20',
    notas: 'Compra semanal de alimentos frescos, lácteos y artículos de limpieza.',
  },
  {
    id: '2',
    title: 'Combustible',
    amount: 18000,
    category: 'Transporte',
    notes: 'Carga de combustible para traslados diarios de la semana.',
    createdAt: '2026-10-21T12:00:00.000Z',
    descripcion: 'Combustible',
    monto: 18000,
    categoria: 'Transporte',
    fecha: '2026-10-21',
    notas: 'Carga de combustible para traslados diarios de la semana.',
  },
  {
    id: '3',
    title: 'Internet',
    amount: 32000,
    category: 'Servicios',
    notes: 'Pago de factura mensual del servicio de fibra óptica hogar.',
    createdAt: '2026-10-22T12:00:00.000Z',
    descripcion: 'Internet',
    monto: 32000,
    categoria: 'Servicios',
    fecha: '2026-10-22',
    notas: 'Pago de factura mensual del servicio de fibra óptica hogar.',
  },
];

export { CATEGORIES, CATEGORY_STYLES, DEFAULT_CATEGORY_STYLE };
