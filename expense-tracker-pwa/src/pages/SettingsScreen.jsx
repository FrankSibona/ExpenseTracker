import React, { useState } from 'react';

export default function SettingsScreen() {
  const [notificaciones, setNotificaciones] = useState(true);
  const [moneda, setMoneda] = useState('ARS');

  return (
    <div className="fade-in">
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--color-text-main)', marginBottom: 4 }}>
          Configuración
        </h1>
        <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
          Preferencias de la aplicación
        </p>
      </div>

      <div className="settings-section">
        <div className="settings-item">
          <div>
            <div className="settings-item-label">Notificaciones de Gastos</div>
            <div className="settings-item-desc">Avisos y recordatorios de registros</div>
          </div>
          <input
            type="checkbox"
            role="switch"
            checked={notificaciones}
            onChange={(e) => setNotificaciones(e.target.checked)}
            style={{ width: '22px', height: '22px', cursor: 'pointer' }}
          />
        </div>

        <div className="settings-item">
          <div>
            <div className="settings-item-label">Moneda Predeterminada</div>
            <div className="settings-item-desc">Pesos Argentinos ($ ARS)</div>
          </div>
          <select
            value={moneda}
            onChange={(e) => setMoneda(e.target.value)}
            style={{ width: 'auto', padding: '6px 12px', fontSize: '0.85rem' }}
          >
            <option value="ARS">ARS ($)</option>
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
          </select>
        </div>
      </div>

      <div className="settings-section">
        <div className="settings-item">
          <div>
            <div className="settings-item-label">Versión Web PWA</div>
            <div className="settings-item-desc">Sprint 2 - React + Vite</div>
          </div>
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--color-text-muted)' }}>
            v1.0.0
          </span>
        </div>
      </div>
    </div>
  );
}
