import { useEffect, useRef, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';

export default function EscanerCodigoBarras({ alDetectar, alCerrar }) {
  const scannerRef = useRef(null);
  const [errorEntorno, setErrorEntorno] = useState(null);

  useEffect(() => {
    // Configuración del scanner
    const escaner = new Html5QrcodeScanner(
      "reader",
      { 
        fps: 10, 
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0,
        showTorchButtonIfSupported: true
      },
      /* verbose= */ false
    );

    const alEscanearExito = (textoDecodificado) => {
      // Detener el escaneo tras éxito para evitar lecturas múltiples
      escaner.clear().then(() => {
         alDetectar(textoDecodificado);
      }).catch(err => console.error("Error limpiando scanner", err));
    };

    const alEscanearFallo = () => {
      // console.warn(`Code scan error = ${error}`);
    };

    // Renderizar
    try {
        escaner.render(alEscanearExito, alEscanearFallo);
        scannerRef.current = escaner;
    } catch (e) {
        console.error("Error iniciando scanner", e);
        // Avoid synchronous state update in effect
        setTimeout(() => setErrorEntorno("No se pudo iniciar la cámara. Verifica permisos o usa HTTPS."), 0);
    }

    // Cleanup
    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(e => console.error("Fallo al limpiar", e));
      }
    };
  }, [alDetectar]);

  return (
    <div style={{
      position: 'fixed',
      top: 0, 
      left: 0, 
      width: '100%', 
      height: '100%', 
      backgroundColor: 'rgba(0,0,0,0.9)',
      zIndex: 200,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'white'
    }}>
      <div style={{ width: '100%', maxWidth: '500px', padding: '1rem' }}>
        <h3 style={{ textAlign: 'center', marginBottom: '1rem' }}>Escaneando Producto...</h3>
        
        {errorEntorno ? (
             <div style={{ color: '#EF4444', textAlign: 'center', padding: '1rem', background: '#fff', borderRadius: '8px' }}>
                <p>{errorEntorno}</p>
                <button onClick={alCerrar} className="btn" style={{ marginTop: '0.5rem', background: '#333', color: 'white' }}>Cerrar</button>
             </div>
        ) : (
            <div id="reader" style={{ width: '100%', background: 'white', borderRadius: '8px', overflow: 'hidden' }}></div>
        )}
      </div>
      
      {!errorEntorno && (
        <button 
            onClick={() => {
                if (scannerRef.current) scannerRef.current.clear();
                alCerrar();
            }}
            className="btn"
            style={{ 
                marginTop: '1rem', 
                backgroundColor: '#EF4444', 
                color: 'white',
                padding: '0.75rem 2rem',
                fontSize: '1rem'
            }}
        >
            Cancelar Escaneo
        </button>
      )}
    </div>
  );
}
