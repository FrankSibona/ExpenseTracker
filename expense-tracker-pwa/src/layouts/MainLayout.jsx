import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import InstallBanner from '../components/InstallBanner';

export default function MainLayout() {
  return (
    <div className="app-shell">
      {/* Main Content Area (no top header, identical to Sprint 1 headerShown: false) */}
      <main className="app-main">
        <InstallBanner />
        <Outlet />
      </main>

      {/* Bottom Tab Navigation (exactly 2 tabs matching Sprint 1 TabNavigator.js) */}
      <nav className="bottom-nav" aria-label="Navegación principal">
        <NavLink
          to="/"
          className={({ isActive }) => `nav-tab ${isActive ? 'active' : ''}`}
          end
        >
          {({ isActive }) => (
            <>
              {isActive ? (
                /* Home filled */
                <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 3L2 12h3v8h6v-6h2v6h6v-8h3L12 3z" />
                </svg>
              ) : (
                /* Home outline */
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                  <polyline points="9 22 9 12 15 12 15 22" />
                </svg>
              )}
              <span className="tab-label">Inicio</span>
            </>
          )}
        </NavLink>

        <NavLink
          to="/expenses"
          className={({ isActive }) => `nav-tab ${isActive ? 'active' : ''}`}
        >
          {({ isActive }) => (
            <>
              {isActive ? (
                /* Wallet filled */
                <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M21 7.28V5c0-1.1-.9-2-2-2H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2v-2.28c.59-.35 1-.99 1-1.72V9c0-.73-.41-1.37-1-1.72zM20 9v6h-7V9h7zM5 5h14v2H5V5z" />
                </svg>
              ) : (
                /* Wallet outline */
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
                  <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
                  <path d="M18 12a2 2 0 0 0 0 4h4v-4Z" />
                </svg>
              )}
              <span className="tab-label">Gastos</span>
            </>
          )}
        </NavLink>
      </nav>
    </div>
  );
}
