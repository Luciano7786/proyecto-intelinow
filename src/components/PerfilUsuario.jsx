import { useState, useEffect, useRef } from 'react';
import { usarCompras } from '../context/ContextoCompras';
import { ServicioAutenticacion } from '../services/servicio.autenticacion';
// Storage ELIMINADO intencionalmente. Usamos Base64.
// import { storage } from '../services/firebase.config'; 
// import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

export default function PerfilUsuario({ cerrar }) {
  const { usuario, perfil, actualizarPerfil } = usarCompras();
  
  // Estados Locales
  const [nombre, setNombre] = useState('');
  const [fotoURL, setFotoURL] = useState(''); // Base64 string
  const [previewURL, setPreviewURL] = useState('');
  
  const [activarAlerta, setActivarAlerta] = useState(false);
  const [alertaGasto, setAlertaGasto] = useState('');
  
  const [mensaje, setMensaje] = useState({ tipo: '', texto: '' });
  const [guardando, setGuardando] = useState(false);
  const [enviandoReset, setEnviandoReset] = useState(false);
  
  const inputRef = useRef(null);

  useEffect(() => {
     if (perfil) {
         setNombre(perfil.nombre || '');
         setFotoURL(perfil.foto || '');
         setPreviewURL(perfil.foto || '');
         setActivarAlerta(perfil.preferencias?.activarAlerta || false);
         setAlertaGasto(perfil.preferencias?.alertaGasto || '');
     }
  }, [perfil]);

  // Lógica de Compresión Cliente (Base64)
  const procesarImagen = (archivo) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(archivo);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target.result;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          
          // Max 500px aspect ratio
          const MAX_SIZE = 500;
          if (width > height) {
            if (width > MAX_SIZE) {
              height *= MAX_SIZE / width;
              width = MAX_SIZE;
            }
          } else {
            if (height > MAX_SIZE) {
              width *= MAX_SIZE / height;
              height = MAX_SIZE;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          
          // JPEG Q=0.7
          const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
          resolve(dataUrl);
        };
        img.onerror = (err) => reject(err);
      };
      reader.onerror = (err) => reject(err);
    });
  };

  const manejarSeleccionArchivo = async (e) => {
      if (e.target.files && e.target.files[0]) {
          const archivo = e.target.files[0];
          try {
              const base64 = await procesarImagen(archivo);
              setFotoURL(base64); 
              setPreviewURL(base64);
          } catch (error) {
              console.error(error);
              setMensaje({ tipo: 'error', texto: 'Error al procesar imagen.' });
          }
      }
  };

  const guardarCambios = async (e) => {
      e.preventDefault();
      setGuardando(true);
      setMensaje({});

      try {
          const datos = {
              nombre,
              foto: fotoURL, // Guardado directo del string
              preferencias: {
                  activarAlerta,
                  alertaGasto: parseFloat(alertaGasto) || 0
              }
          };
    
          const exito = await actualizarPerfil(datos);
          
          if (exito) {
              setMensaje({ tipo: 'exito', texto: 'Perfil guardado correctamente' });
              setTimeout(() => cerrar(), 1500);
          } else {
              setMensaje({ tipo: 'error', texto: 'Error al guardar.' });
          }
      } catch (error) {
          console.error(error);
          setMensaje({ tipo: 'error', texto: 'Error inesperado.' });
      } finally {
          setGuardando(false);
      }
  };

  const manejarReestablecerPassword = async () => {
    if (!usuario?.email) return;
    if (!confirm(`¿Enviar correo de recuperación a ${usuario.email}?`)) return;

    setEnviandoReset(true);
    setMensaje({});
    try {
      await ServicioAutenticacion.reestablecerPassword(usuario.email);
      setMensaje({ tipo: 'exito', texto: '¡Correo enviado! Revisa tu bandeja de entrada.' });
    } catch (error) {
      console.error(error);
      setMensaje({ tipo: 'error', texto: 'Error al enviar correo (revisa consola).' });
    } finally {
      setEnviandoReset(false);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex', justifyContent: 'center', alignItems: 'center',
      zIndex: 1000, fontFamily: 'var(--font-main)'
    }}>
      <div style={{
        backgroundColor: 'var(--bg-card)',
        padding: '2rem', borderRadius: '1rem',
        width: '90%', maxWidth: '450px',
        position: 'relative', boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
        maxHeight: '90vh', overflowY: 'auto'
      }}>
        <button 
          onClick={cerrar}
          style={{
            position: 'absolute', top: '1rem', right: '1rem',
            background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer',
            color: 'var(--text-secondary)'
          }}
        >×</button>

        <h2 style={{ textAlign: 'center', marginBottom: '1.5rem', color: 'var(--text-main)' }}>Mi Perfil</h2>

        <input 
            type="file" accept="image/*" ref={inputRef}
            style={{ display: 'none' }}
            onChange={manejarSeleccionArchivo}
        />

        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem', position: 'relative' }}>
            <div 
                onClick={() => inputRef.current.click()}
                style={{ 
                    width: '100px', height: '100px', borderRadius: '50%', 
                    backgroundColor: 'var(--bg-input)',
                    backgroundImage: previewURL ? `url(${previewURL})` : 'none',
                    backgroundSize: 'cover', backgroundPosition: 'center',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '2.5rem', border: '3px solid var(--primary)',
                    color: 'var(--text-secondary)', cursor: 'pointer',
                    position: 'relative', overflow: 'hidden'
                }}
            >
                {!previewURL && (nombre ? nombre.charAt(0).toUpperCase() : '👤')}
                <div style={{
                    position: 'absolute', bottom: 0, left: 0, right: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)', color: 'white',
                    fontSize: '0.8rem', textAlign: 'center', padding: '0.2rem'
                }}>📷</div>
            </div>
        </div>

        {mensaje.texto && (
             <div style={{ 
                 padding: '0.5rem', marginBottom: '1rem', borderRadius: '0.25rem',
                 backgroundColor: mensaje.tipo === 'error' ? '#FECACA' : '#D1FAE5',
                 color: mensaje.tipo === 'error' ? '#DC2626' : '#059669',
                 textAlign: 'center'
             }}>
                 {mensaje.texto}
             </div>
        )}

        <form onSubmit={guardarCambios} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

            {/* Sección Datos Personales */}
            <div style={{ marginBottom: '1rem' }}>
                <h3 style={{ marginBottom: '0.5rem', color: 'var(--text-main)' }}>Datos Personales</h3>
                <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-main)', fontWeight: 'bold' }}>Nombre Visible</label>
                    <input 
                        type="text" value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                        placeholder="Tu nombre"
                        style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-main)' }}
                    />
                </div>
                <div style={{ marginTop: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-main)', fontWeight: 'bold' }}>Email</label>
                    <span style={{ display: 'block', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input-disabled)', color: 'var(--text-secondary)' }}>
                        {usuario?.email || 'No disponible'}
                    </span>
                </div>
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '0.5rem 0' }} />

            {/* Sección Preferencias de Alerta */}
            <div style={{ marginBottom: '1rem' }}>
                <h3 style={{ marginBottom: '0.5rem', color: 'var(--text-main)' }}>Preferencias de Alerta</h3>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', marginBottom: '0.5rem', color: 'var(--text-main)', fontWeight: 'bold' }}>
                    <input 
                        type="checkbox" checked={activarAlerta}
                        onChange={(e) => setActivarAlerta(e.target.checked)}
                        style={{ width: '1.2rem', height: '1.2rem' }}
                    />
                    Activar Alerta de Gastos
                </label>
                {activarAlerta && (
                    <input 
                        type="number" value={alertaGasto}
                        onChange={(e) => setAlertaGasto(e.target.value)}
                        placeholder="Monto"
                        style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-main)' }}
                    />
                )}
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '0.5rem 0' }} />

            {/* --- NUEVA SECCIÓN: SEGURIDAD --- */}
            <div style={{ marginBottom: '1rem' }}>
                <h3 style={{ marginBottom: '0.5rem', color: 'var(--text-main)' }}>Seguridad de la Cuenta</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                    Para proteger tu cuenta, los cambios de contraseña requieren verificación por correo electrónico.
                </p>
                <button 
                    type="button" 
                    onClick={manejarReestablecerPassword}
                    disabled={enviandoReset || !usuario?.email}
                    style={{
                        padding: '0.75rem 1.25rem', borderRadius: '0.5rem',
                        backgroundColor: 'var(--bg-input)', color: 'var(--primary)',
                        border: '1px solid var(--primary)',
                        fontSize: '1rem', cursor: 'pointer', width: '100%',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                        transition: 'all 0.2s ease'
                    }}
                >
                    {enviandoReset ? 'Enviando...' : '📧 Enviar correo para cambiar contraseña'}
                </button>
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '0.5rem 0' }} />

            {/* --- SECCIÓN: MANTENIMIENTO --- */}
            <div style={{ marginBottom: '1rem' }}>
                <h3 style={{ marginBottom: '0.5rem', color: 'var(--text-main)' }}>Mantenimiento</h3>
                <button 
                    type="button" 
                    onClick={() => window.location.reload(true)}
                    className="btn"
                    style={{
                        padding: '0.75rem 1.25rem', borderRadius: '0.5rem',
                        backgroundColor: 'var(--bg-card)', color: 'var(--text-main)',
                        border: '1px solid var(--border-color)',
                        fontSize: '1rem', cursor: 'pointer', width: '100%',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                        transition: 'all 0.2s ease'
                    }}
                >
                    🔄 Actualizar Aplicación
                </button>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem', textAlign: 'center' }}>
                     Si no ves los últimos cambios, usa este botón.
                </p>
            </div>
            


            <button 
                type="submit" className="btn-primary" 
                style={{ marginTop: '1rem', width: '100%' }}
                disabled={guardando}
            >
                {guardando ? 'Guardando...' : 'Guardar Cambios'}
            </button>
        </form>
      </div>
    </div>
  );
}
