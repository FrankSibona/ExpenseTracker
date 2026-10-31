export const mockExpenses = [
  {
    id: '1',
    descripcion: 'Supermercado',
    monto: 25000,
    categoria: 'Comida',
    fecha: '2026-10-20',
    notas: 'Compra semanal de alimentos frescos, lácteos y artículos de limpieza.',
  },
  {
    id: '2',
    descripcion: 'Combustible',
    monto: 18000,
    categoria: 'Transporte',
    fecha: '2026-10-21',
    notas: 'Carga de combustible para traslados diarios de la semana.',
  },
  {
    id: '3',
    descripcion: 'Internet',
    monto: 32000,
    categoria: 'Servicios',
    fecha: '2026-10-22',
    notas: 'Pago de factura mensual del servicio de fibra óptica hogar.',
  },
];

export const CATEGORIES = [
  { id: 'comida', name: 'Comida', color: '#f59e0b', bg: '#fff4e6', text: '#d97706', icon: 'restaurant' },
  { id: 'transporte', name: 'Transporte', color: '#38bdf8', bg: '#e0f2fe', text: '#0284c7', icon: 'directions_car' },
  { id: 'servicios', name: 'Servicios', color: '#a855f7', bg: '#f3e8ff', text: '#7c3aed', icon: 'bolt' },
  { id: 'salud', name: 'Salud', color: '#34d399', bg: '#ecfdf5', text: '#059669', icon: 'medical_services' },
  { id: 'entretenimiento', name: 'Entretenimiento', color: '#f472b6', bg: '#fdf2f8', text: '#db2777', icon: 'sports_esports' },
];

// Paleta de colores e íconos idénticos al Sprint 1 (Bonus #rn-s1-us7)
export const CATEGORY_STYLES = {
  Comida: { bg: '#fff4e6', text: '#d97706', border: '#f59e0b', icon: 'restaurant-outline' },
  Transporte: { bg: '#e0f2fe', text: '#0284c7', border: '#38bdf8', icon: 'car-outline' },
  Servicios: { bg: '#f3e8ff', text: '#7c3aed', border: '#a855f7', icon: 'flash-outline' },
  Salud: { bg: '#ecfdf5', text: '#059669', border: '#34d399', icon: 'medkit-outline' },
  Entretenimiento: { bg: '#fdf2f8', text: '#db2777', border: '#f472b6', icon: 'game-controller-outline' },
};

export const DEFAULT_CATEGORY_STYLE = {
  bg: '#f1f5f9',
  text: '#475569',
  border: '#94a3b8',
  icon: 'pricetag-outline',
};
