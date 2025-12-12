import { useState, useEffect } from 'react';
import { ServicioAutenticacion } from '../services/servicio.autenticacion';
import Logo from '../components/Logo';

export default function InicioSesion() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const [modoRegistro, setModoRegistro] = useState(false);
  const [honeypot, setHoneypot] = useState(''); // Estado para Honeypot
  
  // Límite de tasa local (Rate Limiting)
  const [intentosFallidos, setIntentosFallidos] = useState(0);
  const [bloqueadoHasta, setBloqueadoHasta] = useState(null);

  useEffect(() => {
      // Chequear bloqueo
      if (bloqueadoHasta) {
          const intervalo = setInterval(() => {
             if (Date.now() > bloqueadoHasta) {
                 setBloqueadoHasta(null);
                 setIntentosFallidos(0);
             }
          }, 1000);
          return () => clearInterval(intervalo);
      }
  }, [bloqueadoHasta]);

  const validarEmail = (email) => {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const manejarEnvio = async (e) => {
    e.preventDefault();
    setError('');
    
    // Check de Bloqueo
    if (bloqueadoHasta) {
        const segundos = Math.ceil((bloqueadoHasta - Date.now()) / 1000);
        setError(`Demasiados intentos. Espera ${segundos}s.`);
        return;
    }

    // Validaciones
    if (!email || !password) {
        setError("Por favor completa todos los campos.");
        return;
    }
    
    // CAPA 4: HONEYPOT (Trampa para bots)
    if (honeypot) {
        console.warn("Bot detectado por Honeypot.");
        // Simulamos éxito para no alertar al bot, pero no hacemos nada
        return; 
    }

    if (!validarEmail(email)) {
        setError("El formato del correo electrónico no es válido.");
        return;
    }

    // CAPA 1: Contraseña Militar (Solo en Registro)
    if (modoRegistro) {
        const regexFuerte = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
        if (!regexFuerte.test(password)) {
             setError("La contraseña es débil. Requiere: 8+ caracteres, 1 Mayúscula, 1 Minúscula, 1 Número y 1 Símbolo.");
             return;
        }
    } else {
        // En login normal solo validamos longitud mínima básica
        if (password.length < 6) {
           setError("La contraseña debe tener al menos 6 caracteres.");
           return;
        }
    }

    setCargando(true);

    try {
      if (modoRegistro) {
        await ServicioAutenticacion.registrarUsuario(email, password);
        // Podríamos mostrar mensaje de "Verifica tu email" aquí si implementamos Email Gate estricto
      } else {
        await ServicioAutenticacion.iniciarSesion(email, password);
      }
    } catch (error) {
      console.error(error);
      
      // Manejo de Intentos Fallidos (Seguridad)
      const nuevosIntentos = intentosFallidos + 1;
      setIntentosFallidos(nuevosIntentos);
      if (nuevosIntentos >= 3) {
          setBloqueadoHasta(Date.now() + 30000); // Bloqueo 30s
          setError("Cuenta bloqueada temporalmente por seguridad. Intenta en 30s.");
      } else {
          // Usamos el mensaje del servicio (ya sanitizado/seguro)
          setError(error.message);
      }
    } finally {
      setCargando(false);
    }
  };

  const loginGoogle = async () => {
      try {
          await ServicioAutenticacion.iniciarSesionGoogle();
      } catch (e) {
          console.error(e);
          setError(e.message);
      }
  };

  return (
    <div className="login-page">
      <div className="login-bg-grid"></div>
      
      <div className="tech-card">
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
             {/* Logo con efecto glow opcional si se desea, por ahora standard */}
             <div style={{ display: 'inline-block', filter: 'drop-shadow(0 0 10px rgba(79, 70, 229, 0.5))' }}>
                <Logo size="large" />
             </div>
             <h1 className="tech-title">InteliNow</h1>
             <p className="tech-subtitle">Tu asistente de compras inteligente</p>
        </div>

        <h2 style={{ color: 'white', marginBottom: '1.5rem', textAlign: 'center', fontSize: '1.25rem' }}>
            {modoRegistro ? 'Crear Cuenta' : 'Bienvenido de nuevo'}
        </h2>

        {error && (
            <div style={{ 
                backgroundColor: 'rgba(239, 68, 68, 0.1)', 
                border: '1px solid rgba(239, 68, 68, 0.2)',
                color: '#FCA5A5', 
                padding: '0.75rem', borderRadius: '0.5rem', marginBottom: '1.5rem',
                fontSize: '0.9rem', textAlign: 'center',
                backdropFilter: 'blur(5px)'
            }}>
                ⚠️ {error}
            </div>
        )}

        <form onSubmit={manejarEnvio}>
            <div className="tech-input-wrapper">
                <label className="tech-label">Correo Electrónico</label>
                <input 
                    type="email" 
                    className="tech-input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tucorreo@ejemplo.com"
                    disabled={!!bloqueadoHasta}
                />
            </div>

            {/* Input Oculto (Honeypot) */}
            <div style={{ opacity: 0, position: 'absolute', width: 0, height: 0, zIndex: -1 }}>
                <input type="text" name="website" tabIndex="-1" autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
            </div>

            <div className="tech-input-wrapper">
                 <label className="tech-label">Contraseña</label>
                 <input 
                    type="password" 
                    className="tech-input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    disabled={!!bloqueadoHasta}
                />
                {modoRegistro && password.length > 0 && (
                    <div style={{ marginTop: '0.5rem', height: '4px', background: 'rgba(255,255,255,0.1)', borderRadius: '2px', overflow: 'hidden' }}>
                        <div style={{ 
                            height: '100%', 
                            width: `${Math.min((password.length / 12) * 100, 100)}%`,
                            background: password.length < 8 ? '#EF4444' : '#10B981',
                            transition: 'all 0.3s ease'
                        }}></div>
                    </div>
                )}
            </div>

            <button 
                type="submit" 
                className="tech-btn-primary" 
                disabled={cargando || !!bloqueadoHasta}
                style={{ opacity: (cargando || !!bloqueadoHasta) ? 0.7 : 1 }}
            >
                {cargando ? (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                        <div className="loader-spin"></div> Procesando...
                    </div>
                ) : (modoRegistro ? 'Registrarse' : 'Iniciar Sesión')}
            </button>
        </form>

        <div style={{ display: 'flex', alignItems: 'center', margin: '1.5rem 0', color: '#64748B' }}>
            <div style={{ flex: 1, height: '1px', backgroundColor: 'rgba(148, 163, 184, 0.1)' }}></div>
            <span style={{ padding: '0 1rem', fontSize: '0.8rem' }}>o continúa con</span>
            <div style={{ flex: 1, height: '1px', backgroundColor: 'rgba(148, 163, 184, 0.1)' }}></div>
        </div>

        <button 
            type="button"
            className="tech-btn-google"
            onClick={loginGoogle}
        >
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="G" style={{ width: '18px', height: '18px' }} />
            Google
        </button>

        <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
            <button 
                onClick={() => {
                    setModoRegistro(!modoRegistro);
                    setError('');
                }}
                className="tech-link"
                style={{ background: 'none', border: 'none', fontSize: '0.9rem' }}
            >
                {modoRegistro ? '¿Ya tienes cuenta? Inicia Sesión' : '¿No tienes cuenta? Regístrate gratis'}
            </button>
        </div>
      </div>
      
      <div className="tech-footer" style={{ position: 'absolute', bottom: '1rem' }}>
          <div className="tech-badge">🔒 <span>TLS Sec</span></div>
          <div className="tech-badge">🛡️ <span>Data Encrypted</span></div>
      </div>

    </div>
  );
}
