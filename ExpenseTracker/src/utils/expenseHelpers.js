import { Alert } from 'react-native';

export function isSameDay(a, b) {
    return (
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate()
    );
}

export function isExpenseInMonth(item, month, year) {
    if (!item?.createdAt) return false;
    const d = new Date(item.createdAt);
    return !Number.isNaN(d.getTime()) && d.getMonth() === month && d.getFullYear() === year;
}

export function filterExpensesByMonth(expenses, month, year) {
    return (expenses || []).filter((item) => isExpenseInMonth(item, month, year));
}

export function getCategoryMonthlyTotals(expenses, month, year, excludeExpenseId = null) {
    const sums = {};
    for (const item of expenses || []) {
        if (excludeExpenseId && String(item.id) === String(excludeExpenseId)) {
            continue;
        }
        if (!isExpenseInMonth(item, month, year)) {
            continue;
        }
        const cat = item.category || 'Otros';
        sums[cat] = (sums[cat] || 0) + Number(item.amount ?? 0);
    }
    return sums;
}

export function confirmDeleteExpense(expenseTitle, onConfirm, customMessage = null) {
    const message =
        customMessage || `¿Querés eliminar "${expenseTitle || 'este gasto'}"?`;

    Alert.alert('Eliminar gasto', message, [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', style: 'destructive', onPress: onConfirm },
    ]);
}
