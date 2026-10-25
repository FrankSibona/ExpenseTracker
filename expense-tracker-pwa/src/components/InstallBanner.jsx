import React from 'react';
import usePWAInstall from '../hooks/usePWAInstall';

export default function InstallBanner() {
  const { isInstallable, installApp } = usePWAInstall();

  if (!isInstallable) return null;

  return (
    <aside className="install-banner" aria-label="Instalar aplicación">
      <div className="install-banner-content">
        <img
          src="/icons/icon-192.png"
          alt="ExpenseTracker icon"
          className="install-banner-icon"
        />
        <div>
          <h3 className="install-banner-title">Instalar ExpenseTracker</h3>
          <p className="install-banner-subtitle">
            Acceso rápido y modo offline en tu pantalla de inicio
          </p>
        </div>
      </div>
      <button
        type="button"
        className="install-banner-btn"
        onClick={installApp}
      >
        Instalar
      </button>
    </aside>
  );
}
