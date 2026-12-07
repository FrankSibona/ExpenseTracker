import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ExpensesProvider } from './context/ExpensesContext'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ExpensesProvider>
        <App />
      </ExpensesProvider>
    </BrowserRouter>
  </StrictMode>,
)
