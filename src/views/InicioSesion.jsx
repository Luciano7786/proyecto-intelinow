import { useState } from 'react';
import Logo from '../components/Logo';

import { ServicioAutenticacion } from '../services/servicio.autenticacion';

export default function InicioSesion() {
  const [esRegistro, setEsRegistro] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');

  const manejarEnvio = async (e) => {
    e.preventDefault();
    setCargando(true);
    setError(null);
    try {

      if (esRegistro) {
        await ServicioAutenticacion.registrarUsuario(correo, clave);
      } else {
        await ServicioAutenticacion.iniciarSesion(correo, clave);
      }
      // El listener de auth en App.jsx maneja la navegación
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="container" style={{ 
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', 
      minHeight: '100vh', padding: '2rem' 
    }}>
      <div className="card animate-fade-in" style={{ width: '100%', maxWidth: '400px', padding: '2rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <Logo size="large" style={{ marginBottom: '1rem' }} />
          <h1 style={{ fontSize: '1.75rem', color: 'var(--primary)', marginTop: '0.5rem' }}>InteliNow</h1>
          <p style={{ color: 'var(--text-muted)' }}>Tu asistente de compras inteligente</p>
        </div>

        <form onSubmit={manejarEnvio}>
          <div className="input-group">
            <label className="label">Correo Electrónico</label>
            <input 
              type="email" 
              className="input" 
              placeholder="nombre@ejemplo.com" 
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              required 
            />
          </div>
          
          <div className="input-group">
            <label className="label">Contraseña</label>
            <input 
              type="password" 
              className="input" 
              placeholder="••••••••" 
              value={clave}
              onChange={(e) => setClave(e.target.value)}
              required 
            />
          </div>

          <button type="submit" className="btn btn-primary btn-full" style={{ padding: '0.75rem' }} disabled={cargando}>
            {cargando ? 'Procesando...' : (esRegistro ? 'Crear Cuenta' : 'Iniciar Sesión')}
          </button>
          
          {error && (
            <p style={{ color: 'var(--danger)', textAlign: 'center', marginTop: '1rem', fontSize: '0.9rem' }}>
              {error}
            </p>
          )}
        </form>

        <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.9rem' }}>
          <p style={{ color: 'var(--text-secondary)' }}>
            {esRegistro ? '¿Ya tienes cuenta?' : '¿No tienes cuenta?'}
            <span 
              onClick={() => setEsRegistro(!esRegistro)}
              style={{ 
                color: 'var(--primary)', fontWeight: 600, cursor: 'pointer', marginLeft: '0.5rem' 
              }}
            >
              {esRegistro ? 'Inicia Sesión' : 'Regístrate'}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
