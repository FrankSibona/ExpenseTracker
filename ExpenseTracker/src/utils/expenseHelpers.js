// Funciones auxiliares compartidas para fechas, totales mensuales y confirmación de borrado
import { Alert } from 'react-native'; // diálogo nativo de confirmación

// Compara si dos fechas corresponden al mismo día, mes y año
export function isSameDay(a, b) {
    return (
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate()
    );
}

// Verifica si un gasto pertenece a un mes y año específicos
export function isExpenseInMonth(item, month, year) {
    if (!item?.createdAt) return false;
    const d = new Date(item.createdAt);
    return !Number.isNaN(d.getTime()) && d.getMonth() === month && d.getFullYear() === year;
}

// Filtra una lista de gastos dejando solo los del mes y año indicados
export function filterExpensesByMonth(expenses, month, year) {
    return (expenses || []).filter((item) => isExpenseInMonth(item, month, year));
}

// Suma cuánto se gastó en cada categoría durante un mes y año (opcionalmente excluyendo un gasto)
export function getCategoryMonthlyTotals(expenses, month, year, excludeExpenseId = null) {
    const sums = {};
    for (const item of expenses || []) {
        if (excludeExpenseId && String(item.id) === String(excludeExpenseId)) {
            continue; // omite el gasto indicado (útil al editar)
        }
        if (!isExpenseInMonth(item, month, year)) {
            continue;
        }
        const cat = item.category || 'Otros';
        sums[cat] = (sums[cat] || 0) + Number(item.amount ?? 0);
    }
    return sums;
}

// Muestra el diálogo nativo para confirmar la eliminación de un gasto
export function confirmDeleteExpense(expenseTitle, onConfirm, customMessage = null) {
    const message =
        customMessage || `¿Querés eliminar "${expenseTitle || 'este gasto'}"?`;

    Alert.alert('Eliminar gasto', message, [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', style: 'destructive', onPress: onConfirm },
    ]);
}
