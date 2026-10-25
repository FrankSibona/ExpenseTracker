import React, { useState, useEffect } from 'react';
import usePWAInstall from '../hooks/usePWAInstall';

export default function InstallBanner() {
  const { isInstallable, isInstalled, isIOS, installApp } = usePWAInstall();
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    // Check if the user previously dismissed the banner in this session
    if (sessionStorage.getItem('pwa_banner_dismissed') === 'true') {
      setDismissed(true);
    }
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
    sessionStorage.setItem('pwa_banner_dismissed', 'true');
  };

  // If already installed (e.g. navigator.standalone or display-mode: standalone) or dismissed, don't show anything
  if (isInstalled || dismissed) {
    return null;
  }

  // Case 1: Android / Chrome / Supported desktop browser with beforeinstallprompt
  if (isInstallable) {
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
              Acceso rápido desde tu inicio y uso sin conexión
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            className="install-banner-btn"
            onClick={installApp}
          >
            Instalar App
          </button>
          <button
            type="button"
            className="install-banner-close"
            onClick={handleDismiss}
            aria-label="Cerrar aviso de instalación"
          >
            ✕
          </button>
        </div>
      </aside>
    );
  }

  // Case 2: iOS Safari manual installation instructions
  if (isIOS) {
    return (
      <aside className="install-banner ios-install-banner" aria-label="Instrucciones para instalar en iOS">
        <div className="install-banner-content">
          <img
            src="/icons/apple-touch-icon.png"
            alt="ExpenseTracker icon"
            className="install-banner-icon"
          />
          <div>
            <h3 className="install-banner-title">Instalar en tu iPhone o iPad</h3>
            <p className="install-banner-subtitle">
              Tocá el botón <strong>Compartir</strong>{' '}
              <span className="ios-share-icon" aria-label="Ícono de compartir">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline', verticalAlign: '-2px' }}>
                  <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
                  <polyline points="16 6 12 2 8 6" />
                  <line x1="12" y1="2" x2="12" y2="15" />
                </svg>
              </span>{' '}
              en Safari y luego <strong>"Agregar a inicio" ➕</strong>.
            </p>
          </div>
        </div>
        <button
          type="button"
          className="install-banner-close"
          onClick={handleDismiss}
          aria-label="Cerrar aviso de instalación"
        >
          ✕
        </button>
      </aside>
    );
  }

  return null;
}
