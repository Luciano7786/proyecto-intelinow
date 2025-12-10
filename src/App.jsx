import { useState, useEffect } from 'react';
import { ProveedorCompras, usarCompras } from './context/ContextoCompras';
import { ServicioAutenticacion } from './services/servicio.autenticacion';
import ListaNecesidades from './views/ListaNecesidades';
import ModoSupermercado from './views/ModoSupermercado';
import HistorialCompras from './views/HistorialCompras';

import InicioSesion from './views/InicioSesion';
import Logo from './components/Logo';

function ContenidoApp() {
  const [usuario, setUsuario] = useState(null);
  const [cargandoUsuario, setCargandoUsuario] = useState(true);
  const [vistaActual, setVistaActual] = useState('necesidades');
  const { tema, fijarTema } = usarCompras();

  useEffect(() => {
    const desuscribir = ServicioAutenticacion.suscribirseCambiosAuth((usuarioActual) => {
      setUsuario(usuarioActual);
      setCargandoUsuario(false);
    });
    return () => desuscribir();
  }, []);

  const manejarCierreSesion = () => {
    ServicioAutenticacion.cerrarSesion();
  };

  const alternarTema = () => {
      fijarTema(tema === 'light' ? 'dark' : 'light');
  };

  if (cargandoUsuario) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>Cargando InteliNow...</div>;
  }

  if (!usuario) {
    return <InicioSesion />;
  }

  return (
      <div className="app-container">
        
        {/* Header Superior - Logo y Título */}
        <header style={{
          backgroundColor: 'var(--bg-card)',
          borderBottom: '1px solid var(--border-color)',
          padding: '1rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center', /* Centrado en mobile */
          position: 'sticky',
          top: 0,
          zIndex: 40,
          transition: 'background-color 0.3s ease'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', maxWidth: '1024px', width: '100%', margin: '0 auto' }}>
             <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Logo size="small" />
                <h1 style={{ fontSize: '1.25rem', color: 'var(--text-main)', margin: 0 }}>InteliNow</h1>
             </div>

             <div style={{ display: 'flex', gap: '0.5rem' }}>
               <button 
                 onClick={manejarCierreSesion}
                 className="btn"
                 style={{ 
                   background: 'none', 
                   color: '#EF4444',
                   padding: '0.5rem', 
                   fontSize: '1.2rem',
                   border: '1px solid var(--border-color)'
                 }}
                 title="Cerrar Sesión"
                 aria-label="Cerrar Sesión"
               >
                 🚪
               </button>
               <button 
                 onClick={alternarTema}
                 className="btn"
                 style={{ 
                   background: 'var(--bg-input)', 
                   padding: '0.5rem', 
                   fontSize: '1.2rem',
                   border: '1px solid var(--border-color)'
                 }}
                 aria-label="Cambiar Tema"
               >
                 {tema === 'light' ? '🌙' : '☀️'}
               </button>
             </div>
          </div>
        </header>

        <main className="container" style={{ paddingBottom: '100px' /* Espacio para nav mobile */ }}>
          {vistaActual === 'necesidades' && <ListaNecesidades cambiarVista={() => setVistaActual('supermercado')} />}
          {vistaActual === 'supermercado' && <ModoSupermercado />}
          {vistaActual === 'historial' && <HistorialCompras />}
        </main>

        {/* Navegación - Responsiva vía CSS (.bottom-nav) */}
        <nav className="bottom-nav">
          <BotonNav 
            activo={vistaActual === 'necesidades'} 
            alHacerClick={() => setVistaActual('necesidades')}
            icono="📝"
            etiqueta="Planificar"
          />
          <BotonNav 
            activo={vistaActual === 'supermercado'} 
            alHacerClick={() => setVistaActual('supermercado')}
            icono="🛒"
            etiqueta="Modo Compra"
          />
          <BotonNav 
            activo={vistaActual === 'historial'} 
            alHacerClick={() => setVistaActual('historial')}
            icono="🧾"
            etiqueta="Tickets"
          />
        </nav>
      </div>
  );
}

function App() {
  return (
    <ProveedorCompras>
      <ContenidoApp />
    </ProveedorCompras>
  );
}

function BotonNav({ activo, alHacerClick, icono, etiqueta }) {
  return (
    <button 
      onClick={alHacerClick}
      className={`nav-btn ${activo ? 'active' : ''}`}
    >
      <span>{icono}</span>
      <span>{etiqueta}</span>
    </button>
  )
}

export default App;
