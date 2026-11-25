import React, { useState } from 'react';
import usePWAInstall from '../hooks/usePWAInstall';
import { useExpenses } from '../context/ExpensesContext';

export default function SettingsScreen({
  onOpenNewExpense,
  onResetExpenses,
}) {
  const { isInstalled } = usePWAInstall();
  const { expenses } = useExpenses();
  const [recordatorios, setRecordatorios] = useState(true);
  const [alertasPresupuesto, setAlertasPresupuesto] = useState(true);
  const [resumenSemanal, setResumenSemanal] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');

  const handleReset = () => {
    if (onResetExpenses) {
      onResetExpenses();
      setFeedbackMsg('Se restauraron los datos iniciales de demostración.');
      setTimeout(() => setFeedbackMsg(''), 3000);
    }
  };

  return (
    <main className="settings-screen-container fade-in">
      <header className="settings-header">
        <h1 className="expenses-title">Ajustes</h1>
        <p className="expenses-subtitle">Preferencias y estado de la aplicación</p>
      </header>

      {/* Sección Preferencias (migración de Switch -> input checkbox role="switch") */}
      <section className="settings-card" aria-labelledby="settings-prefs-heading">
        <h2 id="settings-prefs-heading" className="settings-section-title">
          Preferencias
        </h2>

        <label htmlFor="switch-recordatorios" className="settings-switch-row">
          <div className="settings-row-texts">
            <span className="settings-row-label">Recordatorios diarios</span>
            <span className="settings-row-desc">Aviso para registrar tus gastos del día</span>
          </div>
          <input
            id="switch-recordatorios"
            type="checkbox"
            role="switch"
            className="rn-switch"
            checked={recordatorios}
            onChange={(e) => setRecordatorios(e.target.checked)}
          />
        </label>

        <label htmlFor="switch-alertas" className="settings-switch-row">
          <div className="settings-row-texts">
            <span className="settings-row-label">Alertas de presupuesto</span>
            <span className="settings-row-desc">Notificar cuando un rubro supere el promedio</span>
          </div>
          <input
            id="switch-alertas"
            type="checkbox"
            role="switch"
            className="rn-switch"
            checked={alertasPresupuesto}
            onChange={(e) => setAlertasPresupuesto(e.target.checked)}
          />
        </label>

        <label htmlFor="switch-resumen" className="settings-switch-row">
          <div className="settings-row-texts">
            <span className="settings-row-label">Resumen semanal</span>
            <span className="settings-row-desc">Balance consolidado al cierre de cada semana</span>
          </div>
          <input
            id="switch-resumen"
            type="checkbox"
            role="switch"
            className="rn-switch"
            checked={resumenSemanal}
            onChange={(e) => setResumenSemanal(e.target.checked)}
          />
        </label>
      </section>

      {/* Sección Acciones rápidas / Demo */}
      <section className="settings-card" aria-labelledby="settings-demo-heading">
        <h2 id="settings-demo-heading" className="settings-section-title">
          Datos de demostración
        </h2>
        <p className="settings-demo-info">
          Actualmente tenés <strong>{expenses.length}</strong>{' '}
          {expenses.length === 1 ? 'gasto cargado' : 'gastos cargados'} en la sesión.
        </p>

        <div className="settings-actions-group">
          {onOpenNewExpense && (
            <button
              type="button"
              className="settings-btn-primary"
              onClick={onOpenNewExpense}
            >
              Registrar Nuevo Gasto
            </button>
          )}
          {onResetExpenses && (
            <button
              type="button"
              className="settings-btn-secondary"
              onClick={handleReset}
            >
              Restaurar gastos iniciales
            </button>
          )}
        </div>

        {feedbackMsg && (
          <p className="settings-feedback" role="status">
            {feedbackMsg}
          </p>
        )}
      </section>

      {/* Sección Información de la PWA */}
      <section className="settings-card" aria-labelledby="settings-about-heading">
        <h2 id="settings-about-heading" className="settings-section-title">
          Acerca de ExpenseTracker
        </h2>
        <dl className="settings-about-list">
          <div className="settings-about-row">
            <dt>Versión</dt>
            <dd>Sprint 2 (PWA)</dd>
          </div>
          <div className="settings-about-row">
            <dt>Modo actual</dt>
            <dd>
              <span className={`settings-mode-badge ${isInstalled ? 'installed' : ''}`}>
                {isInstalled ? 'App instalada' : 'Navegador web'}
              </span>
            </dd>
          </div>
          <div className="settings-about-row">
            <dt>Moneda</dt>
            <dd>ARS ($)</dd>
          </div>
        </dl>
      </section>
    </main>
  );
}
