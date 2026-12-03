import React, { useMemo, useState, useEffect } from 'react';
import { Modal, View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/theme';

const WEEKDAYS = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'];

function isSameDay(a, b) {
    return (
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate()
    );
}

export default function DatePickerModal({ visible, value, onSelect, onClose }) {
    const { colors, radii, shadow } = useTheme();
    const styles = useMemo(() => createStyles(colors, radii, shadow), [colors, radii, shadow]);

    const today = useMemo(() => {
        const t = new Date();
        t.setHours(23, 59, 59, 999);
        return t;
    }, [visible]);

    const [viewYear, setViewYear] = useState(() => (value || new Date()).getFullYear());
    const [viewMonth, setViewMonth] = useState(() => (value || new Date()).getMonth());

    useEffect(() => {
        if (visible) {
            const base = value || new Date();
            setViewYear(base.getFullYear());
            setViewMonth(base.getMonth());
        }
    }, [visible, value]);

    const canGoNext =
        viewYear < today.getFullYear() ||
        (viewYear === today.getFullYear() && viewMonth < today.getMonth());

    const shiftMonth = (delta) => {
        if (delta > 0 && !canGoNext) return;
        const next = new Date(viewYear, viewMonth + delta, 1);
        setViewYear(next.getFullYear());
        setViewMonth(next.getMonth());
    };

    const monthTitle = useMemo(() => {
        const label = new Date(viewYear, viewMonth, 1).toLocaleDateString('es-AR', {
            month: 'long',
            year: 'numeric',
        });
        return label.charAt(0).toUpperCase() + label.slice(1);
    }, [viewYear, viewMonth]);

    const cells = useMemo(() => {
        const firstDay = new Date(viewYear, viewMonth, 1);
        // Lunes = 0 ... Domingo = 6
        const startOffset = (firstDay.getDay() + 6) % 7;
        const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

        const list = [];
        for (let i = 0; i < startOffset; i++) {
            list.push(null);
        }
        for (let d = 1; d <= daysInMonth; d++) {
            list.push(new Date(viewYear, viewMonth, d, 12, 0, 0));
        }
        return list;
    }, [viewYear, viewMonth]);

    const handleSelectToday = () => {
        onSelect(new Date());
        onClose();
    };

    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
            <Pressable style={styles.backdrop} onPress={onClose}>
                <Pressable style={styles.sheet} onPress={() => {}}>
                    <View style={styles.headerRow}>
                        <Text style={styles.sheetTitle}>Elegir fecha</Text>
                        <Pressable
                            onPress={onClose}
                            hitSlop={10}
                            accessibilityRole="button"
                            accessibilityLabel="Cerrar calendario"
                        >
                            <Ionicons name="close" size={22} color={colors.textMuted} />
                        </Pressable>
                    </View>

                    <View style={styles.monthNavRow}>
                        <Pressable
                            onPress={() => shiftMonth(-1)}
                            style={styles.navBtn}
                            hitSlop={8}
                            accessibilityRole="button"
                            accessibilityLabel="Mes anterior"
                        >
                            <Ionicons name="chevron-back" size={18} color={colors.text} />
                        </Pressable>

                        <Text style={styles.monthLabel}>{monthTitle}</Text>

                        <Pressable
                            onPress={() => shiftMonth(1)}
                            disabled={!canGoNext}
                            style={[styles.navBtn, !canGoNext && styles.navBtnDisabled]}
                            hitSlop={8}
                            accessibilityRole="button"
                            accessibilityLabel="Mes siguiente"
                        >
                            <Ionicons
                                name="chevron-forward"
                                size={18}
                                color={canGoNext ? colors.text : colors.textFaint}
                            />
                        </Pressable>
                    </View>

                    <View style={styles.weekdaysRow}>
                        {WEEKDAYS.map((day) => (
                            <Text key={day} style={styles.weekdayText}>
                                {day}
                            </Text>
                        ))}
                    </View>

                    <View style={styles.daysGrid}>
                        {cells.map((dateObj, idx) => {
                            if (!dateObj) {
                                return <View key={`empty-${idx}`} style={styles.dayCell} />;
                            }

                            const isFuture = dateObj.getTime() > today.getTime();
                            const isSelected = value ? isSameDay(dateObj, value) : false;
                            const isTodayCell = isSameDay(dateObj, today);

                            return (
                                <View key={dateObj.toISOString()} style={styles.dayCell}>
                                    <Pressable
                                        disabled={isFuture}
                                        onPress={() => {
                                            onSelect(dateObj);
                                            onClose();
                                        }}
                                        accessibilityRole="button"
                                        accessibilityState={{
                                            disabled: isFuture,
                                            selected: isSelected,
                                        }}
                                        style={({ pressed }) => [
                                            styles.dayBtn,
                                            isTodayCell && !isSelected && styles.dayBtnToday,
                                            isSelected && styles.dayBtnSelected,
                                            isFuture && styles.dayBtnDisabled,
                                            pressed && !isFuture && { opacity: 0.75 },
                                        ]}
                                    >
                                        <Text
                                            style={[
                                                styles.dayText,
                                                isTodayCell && !isSelected && styles.dayTextToday,
                                                isSelected && styles.dayTextSelected,
                                                isFuture && styles.dayTextDisabled,
                                            ]}
                                        >
                                            {dateObj.getDate()}
                                        </Text>
                                    </Pressable>
                                </View>
                            );
                        })}
                    </View>

                    <View style={styles.footerRow}>
                        <Pressable
                            style={styles.todayBtn}
                            onPress={handleSelectToday}
                            accessibilityRole="button"
                        >
                            <Text style={styles.todayBtnText}>Ir a hoy</Text>
                        </Pressable>
                    </View>
                </Pressable>
            </Pressable>
        </Modal>
    );
}

const createStyles = (colors, radii, shadow) =>
    StyleSheet.create({
        backdrop: {
            flex: 1,
            backgroundColor: 'rgba(15, 20, 28, 0.5)',
            justifyContent: 'center',
            paddingHorizontal: 20,
        },
        sheet: {
            backgroundColor: colors.card,
            borderRadius: radii.xl,
            padding: 20,
            ...shadow,
        },
        headerRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 14,
        },
        sheetTitle: {
            fontSize: 17,
            fontWeight: '700',
            color: colors.text,
        },
        monthNavRow: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 14,
        },
        navBtn: {
            width: 36,
            height: 36,
            borderRadius: 18,
            backgroundColor: colors.background,
            alignItems: 'center',
            justifyContent: 'center',
        },
        navBtnDisabled: {
            opacity: 0.4,
        },
        monthLabel: {
            fontSize: 15,
            fontWeight: '600',
            color: colors.text,
        },
        weekdaysRow: {
            flexDirection: 'row',
            marginBottom: 6,
        },
        weekdayText: {
            flex: 1,
            textAlign: 'center',
            fontSize: 12,
            fontWeight: '600',
            color: colors.textMuted,
        },
        daysGrid: {
            flexDirection: 'row',
            flexWrap: 'wrap',
        },
        dayCell: {
            width: '14.2857%',
            aspectRatio: 1,
            alignItems: 'center',
            justifyContent: 'center',
            padding: 2,
        },
        dayBtn: {
            width: 36,
            height: 36,
            borderRadius: 18,
            alignItems: 'center',
            justifyContent: 'center',
        },
        dayBtnToday: {
            backgroundColor: colors.primarySoft,
        },
        dayBtnSelected: {
            backgroundColor: colors.darkAction,
        },
        dayBtnDisabled: {
            opacity: 0.3,
        },
        dayText: {
            fontSize: 14,
            fontWeight: '500',
            color: colors.text,
            fontVariant: ['tabular-nums'],
        },
        dayTextToday: {
            color: colors.primary,
            fontWeight: '700',
        },
        dayTextSelected: {
            color: colors.onPrimary,
            fontWeight: '700',
        },
        dayTextDisabled: {
            color: colors.textFaint,
        },
        footerRow: {
            marginTop: 12,
            alignItems: 'flex-end',
        },
        todayBtn: {
            paddingVertical: 8,
            paddingHorizontal: 14,
            borderRadius: radii.pill,
            backgroundColor: colors.primarySoft,
        },
        todayBtnText: {
            fontSize: 13,
            fontWeight: '600',
            color: colors.primary,
        },
    });
