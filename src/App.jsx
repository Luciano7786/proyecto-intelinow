import { useState, useEffect, useRef, useCallback } from 'react';
import { ProveedorCompras, usarCompras } from './context/ContextoCompras';
import { ServicioAutenticacion } from './services/servicio.autenticacion';
import ListaNecesidades from './views/ListaNecesidades';
import ModoSupermercado from './views/ModoSupermercado';
import HistorialCompras from './views/HistorialCompras';
import VistaStock from './views/VistaStock';
import GestionGrupos from './components/GestionGrupos'; 
import PerfilUsuario from './components/PerfilUsuario'; 

import InicioSesion from './views/InicioSesion';
import Logo from './components/Logo';

const TIEMPO_LIMITE = 15 * 60 * 1000; // 15 Minutos

function ContenidoApp() {
  const [usuario, setUsuario] = useState(null);
  const [cargandoUsuario, setCargandoUsuario] = useState(true);
  
  // Persistencia de Vista (UX)
  const [vistaActual, setVistaActual] = useState(() => {
     return localStorage.getItem('INTELINOW_VISTA') || 'necesidades';
  });

  useEffect(() => {
     localStorage.setItem('INTELINOW_VISTA', vistaActual);
  }, [vistaActual]);

  
  const [mostrarModalGrupos, setMostrarModalGrupos] = useState(false);
  const [mostrarPerfil, setMostrarPerfil] = useState(false); 

  const { tema, fijarTema, perfil, enLinea } = usarCompras(); // enLinea Nuevo

  useEffect(() => {
    const desuscribir = ServicioAutenticacion.suscribirseCambiosAuth((usuarioActual) => {
      setUsuario(usuarioActual);
      setCargandoUsuario(false);
    });
    return () => desuscribir();
  }, []);

  // CAPA 2: Auto-Logout por Inactividad
  const timerInactividad = useRef(null);

  const manejarCierreSesion = useCallback(() => {
    ServicioAutenticacion.cerrarSesion();
  }, []);

  const resetearTimer = useCallback(() => {
      if (timerInactividad.current) clearTimeout(timerInactividad.current);
      
      if (usuario) {
          timerInactividad.current = setTimeout(() => {
              console.log("Sesión cerrada por inactividad");
              manejarCierreSesion();
          }, TIEMPO_LIMITE);
      }
  }, [usuario, manejarCierreSesion]);

  useEffect(() => {
      // Eventos que resetean el timer
      const eventos = ['mousedown', 'keydown', 'scroll', 'touchstart'];
      
      const manejadorActividad = () => resetearTimer();

      if (usuario) {
          resetearTimer(); // Iniciar al montar/loguear
          eventos.forEach(evento => window.addEventListener(evento, manejadorActividad));
      }

      return () => {
          if (timerInactividad.current) clearTimeout(timerInactividad.current);
          eventos.forEach(evento => window.removeEventListener(evento, manejadorActividad));
      };
  }, [usuario, resetearTimer]);

  const alternarTema = () => {
      fijarTema(tema === 'light' ? 'dark' : 'light');
  };

  if (cargandoUsuario) {
    return (
      <div style={{ 
        display: 'flex', 
        flexDirection: 'column',
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh', 
        backgroundColor: 'var(--bg-main)',
        gap: '1rem'
      }}>
         <div className="animate-pulse">
            <Logo size="large" />
         </div>
         <p style={{ 
            color: 'var(--text-secondary)', 
            fontWeight: 500,
            animation: 'fadeIn 0.5s ease-in'
         }}>
            Cargando tu experiencia...
         </p>
      </div>
    );
  }

  if (!usuario) {
    return <InicioSesion />;
  }

  return (
      <div className="app-container">
        
        {/* Banner Offline */}
        {!enLinea && (
          <div style={{
            backgroundColor: '#F59E0B', 
            color: 'white',
            textAlign: 'center',
            padding: '0.5rem',
            position: 'sticky',
            top: 0,
            zIndex: 50,
            fontSize: '0.9rem',
            fontWeight: 'bold',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}>
            📡 Modo Sin Conexión - Los cambios se guardarán localmente
          </div>
        )}

        {/* CAPA 3: BLOQUEO ESTRICTO (The Wall) */}
        {usuario && !usuario.emailVerified && (
           <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.9)', zIndex: 9999,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            backdropFilter: 'blur(5px)'
           }}>
             <div className="card" style={{ maxWidth: '400px', padding: '2rem', textAlign: 'center' }}>
                <h1 style={{ fontSize: '3rem', margin: 0 }}>🛑</h1>
                <h2 style={{ color: 'var(--text-main)', marginTop: '1rem' }}>Acceso Restringido</h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                    Por seguridad, debes verificar tu correo electrónico <strong>({usuario.email})</strong> para acceder a InteliNow.
                </p>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <button 
                        onClick={() => window.location.reload()}
                        className="btn-primary"
                    >
                        🔄 Ya lo verifiqué (Recargar)
                    </button>

                    <button 
                        onClick={async () => {
                            try {
                                await ServicioAutenticacion.enviarVerificacion(usuario);
                                alert("Correo enviado. Revisa tu bandeja (y spam).");
                            } catch (e) {
                                console.error(e);
                                alert("Error enviando correo. Intenta más tarde.");
                            }
                        }}
                        className="btn"
                        style={{ border: '1px solid var(--primary)', color: 'var(--primary)' }}
                    >
                        📧 Reenviar Correo
                    </button>
                    
                    <button 
                         onClick={manejarCierreSesion}
                         style={{ background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer', textDecoration: 'underline' }}
                    >
                        Cerrar Sesión
                    </button>
                </div>
             </div>
           </div>
        )}
        
        {/* Header Superior - Logo y Título */}
        <header className="app-header glass-panel">
          <div className="app-header-content">
             <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Logo size="small" />
                <h1>InteliNow</h1>
             </div>

             <div style={{ display: 'flex', gap: '0.5rem' }}>
               
               {/* Botón Perfil */}
               <button
                 onClick={() => setMostrarPerfil(true)}
                 className="icon-btn"
                 title="Mi Perfil"
               >
                 {perfil?.foto ? (
                   <img src={perfil.foto} alt="Perfil" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                 ) : (
                   <span>👤</span>
                 )}
               </button>

               {/* Botón de Grupos */}
               <button 
                 onClick={() => setMostrarModalGrupos(true)}
                 className="icon-btn"
                 title="Listas Compartidas"
                 aria-label="Listas Compartidas"
               >
                 👥
               </button>

               <button 
                 onClick={alternarTema}
                 className="icon-btn"
                 aria-label="Cambiar Tema"
               >
                 {tema === 'light' ? '🌙' : '☀️'}
               </button>
               
               <button 
                 onClick={manejarCierreSesion}
                 className="icon-btn"
                 style={{ color: 'var(--danger)' }}
                 title="Cerrar Sesión"
                 aria-label="Cerrar Sesión"
               >
                 🚪
               </button>
             </div>
          </div>
        </header>

        <main className="container" style={{ paddingBottom: '100px' }}>
          {vistaActual === 'stock' && <VistaStock />}
          {vistaActual === 'necesidades' && <ListaNecesidades cambiarVista={() => setVistaActual('supermercado')} />}
          {vistaActual === 'supermercado' && <ModoSupermercado />}
          {vistaActual === 'historial' && <HistorialCompras />}
        </main>

        {mostrarModalGrupos && (
          <GestionGrupos cerrar={() => setMostrarModalGrupos(false)} />
        )}

        {mostrarPerfil && (
          <PerfilUsuario cerrar={() => setMostrarPerfil(false)} />
        )}

        {/* Navegación */}
        <nav className="bottom-nav glass-panel">
          <BotonNav 
            activo={vistaActual === 'stock'} 
            alHacerClick={() => setVistaActual('stock')}
            icono="📦"
            etiqueta="Stock"
          />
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

import { ProveedorNotificaciones } from './context/ProveedorNotificaciones';

function App() {
  return (
    <ProveedorNotificaciones>
      <ProveedorCompras>
        <ContenidoApp />
      </ProveedorCompras>
    </ProveedorNotificaciones>
  );
}

function BotonNav({ activo, alHacerClick, icono, etiqueta }) {
  return (
    <button 
      onClick={alHacerClick}
      className={`nav-item ${activo ? 'active' : ''}`}
    >
      <span>{icono}</span>
      <span>{etiqueta}</span>
    </button>
  )
}

export default App;
