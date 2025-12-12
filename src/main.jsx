import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/sistema-diseno.css';
import './styles/componentes.css';
import './styles/utilidades.css';
import App from './App.jsx'
import ManejadorErrores from './components/ManejadorErrores';

// SEGURIDAD: Silenciar logs en producción para no dar pistas
if (import.meta.env.PROD) {
  console.log = () => {};
  console.warn = () => {};
  console.error = () => {};
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ManejadorErrores>
      <App />
    </ManejadorErrores>
  </StrictMode>,
)
