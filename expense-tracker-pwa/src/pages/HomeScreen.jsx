import React from 'react';
import { Link } from 'react-router-dom';
import { mockExpenses } from '../data/mockExpenses';
import '../styles/HomeScreen.css';

export default function HomeScreen() {
  const total = mockExpenses.reduce((acc, curr) => acc + curr.monto, 0);

  return (
    <main className="home-main">
      <header className="home-header">
        <h1>ExpenseTracker</h1>
        <p>¡Te damos la bienvenida!</p>
      </header>
      
      <section className="home-description">
        <p>Registra y consulta tus gastos personales de forma sencilla.</p>
      </section>
      
      <section className="home-summary">
        <h2>Resumen de gastos</h2>
        <p>Total: ${total}</p>
        <p>Movimientos: {mockExpenses.length}</p>
      </section>
      
      <section className="home-actions">
        <Link to="/expenses" className="btn-primary">
          Ver Listado de Gastos
        </Link>
        <button 
          onClick={() => document.getElementById('new-expense-modal').showModal()} 
          className="btn-secondary"
        >
          Cargar Nuevo Gasto
        </button>
      </section>
    </main>
  );
}