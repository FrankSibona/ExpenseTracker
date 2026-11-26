import React, { useState } from 'react';
import usePWAInstall from '../hooks/usePWAInstall';
import { useExpenses } from '../context/ExpensesContext';
import { mockExpenses } from '../data/mockExpenses';

export default function SettingsScreen({
  onOpenNewExpense,
}) {
  const { isInstalled } = usePWAInstall();
  const { expenses, settings, updateSettings, resetExpenses } = useExpenses();
  const [feedbackMsg, setFeedbackMsg] = useState('');

  const handleToggle = (key) => (e) => {
    updateSettings({ [key]: e.target.checked });
  };

  const handleReset = () => {
    resetExpenses(mockExpenses);
    setFeedbackMsg('Se restauraron los datos de demostración en localStorage.');
    setTimeout(() => setFeedbackMsg(''), 3000);
  };

  const handleClearAll = () => {
    resetExpenses([]);
    setFeedbackMsg('Se vació el listado de gastos en localStorage.');
    setTimeout(() => setFeedbackMsg(''), 3000);
  };

  return (
    <main className="settings-screen-container fade-in">
      <header className="settings-header">
        <h1 className="expenses-title">Ajustes</h1>
        <p className="expenses-subtitle">Preferencias y estado de la aplicación</p>
      </header>

      {/* Sección Preferencias (persistidas en localStorage bajo @expensetracker/settings) */}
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
            checked={Boolean(settings?.recordatorios)}
            onChange={handleToggle('recordatorios')}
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
            checked={Boolean(settings?.alertasPresupuesto)}
            onChange={handleToggle('alertasPresupuesto')}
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
            checked={Boolean(settings?.resumenSemanal)}
            onChange={handleToggle('resumenSemanal')}
          />
        </label>
      </section>

      {/* Sección Acciones rápidas / Demo */}
      <section className="settings-card" aria-labelledby="settings-demo-heading">
        <h2 id="settings-demo-heading" className="settings-section-title">
          Almacenamiento Local (PWA)
        </h2>
        <p className="settings-demo-info">
          Actualmente tenés <strong>{expenses.length}</strong>{' '}
          {expenses.length === 1 ? 'gasto guardado' : 'gastos guardados'} en este dispositivo (localStorage).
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

          <button
            type="button"
            className="settings-btn-secondary"
            onClick={handleReset}
          >
            Cargar datos de prueba
          </button>

          <button
            type="button"
            className="settings-btn-secondary"
            onClick={handleClearAll}
          >
            Vaciar todos los gastos
          </button>
        </div>

        {feedbackMsg ? (
          <p className="settings-feedback" role="status">
            {feedbackMsg}
          </p>
        ) : null}
      </section>

      {/* Sección Acerca de */}
      <section className="settings-card" aria-labelledby="settings-about-heading">
        <h2 id="settings-about-heading" className="settings-section-title">
          Acerca de ExpenseTracker
        </h2>

        <dl className="settings-about-list">
          <div className="settings-about-row">
            <dt>Versión</dt>
            <dd>1.0.0 (Sprint 3 - PWA)</dd>
          </div>
          <div className="settings-about-row">
            <dt>Modo</dt>
            <dd>
              <span className={`settings-mode-badge ${isInstalled ? 'installed' : ''}`}>
                {isInstalled ? 'Instalada (Standalone)' : 'Navegador'}
              </span>
            </dd>
          </div>
          <div className="settings-about-row">
            <dt>Persistencia</dt>
            <dd>Local (localStorage)</dd>
          </div>
          <div className="settings-about-row">
            <dt>Sincronización</dt>
            <dd>Capa 1 (Local)</dd>
          </div>
        </dl>
      </section>
    </main>
  );
}
