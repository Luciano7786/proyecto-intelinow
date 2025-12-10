import { useState } from 'react';
import { usarCompras } from '../context/ContextoCompras';
import FormularioProducto from '../components/FormularioProducto';
import ControlPresupuesto from '../components/ControlPresupuesto';
import AnalisisGastos from '../components/AnalisisGastos';
import ResumenCompra from '../components/ResumenCompra';

export default function ModoSupermercado() {
  const { carrito, totalGasto, agregarProducto, eliminarProducto, limpiarCarrito } = usarCompras();
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [mostrarAnalisis, setMostrarAnalisis] = useState(false);
  const [mostrarResumen, setMostrarResumen] = useState(false);

  // Formateador de moneda
  const formatoMoneda = new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: 0
  });

  return (
    <div className="animate-fade-in">
      {/* Header Sticky: Totales y Presupuesto */}
      <div style={{ position: 'sticky', top: '75px', zIndex: 30, marginBottom: '1.5rem' }}>
        <ControlPresupuesto />
        
        <div className="card" style={{ 
          backgroundColor: 'var(--primary)', 
          color: 'white',
          textAlign: 'center',
          padding: '1rem',
          marginBottom: 0,
          border: 'none',
          boxShadow: 'var(--shadow-md)'
        }}>
          <p style={{ fontSize: '0.8rem', opacity: 0.9, margin: 0 }}>Total Estimado</p>
          <h2 style={{ fontSize: '2rem', fontWeight: 700, margin: '0.2rem 0', color: 'white' }}>
            {formatoMoneda.format(totalGasto)}
          </h2>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', fontSize: '0.8rem', opacity: 0.9 }}>
             <span>{carrito.length} prod.</span>
             <span style={{ cursor: 'pointer', textDecoration: 'underline' }} onClick={() => setMostrarAnalisis(!mostrarAnalisis)}>
               {mostrarAnalisis ? 'Ocultar Gráficos' : 'Ver Gráficos 📊'}
             </span>
          </div>
        </div>
      </div>

      {mostrarAnalisis && (
        <div className="animate-fade-in" style={{ marginBottom: '1rem' }}>
          <AnalisisGastos />
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h3 style={{ margin: 0 }}>🛒 Carrito</h3>
        {carrito.length > 0 && (
          <div style={{ display: 'flex', gap: '0.5rem' }}>
             <button onClick={limpiarCarrito} style={{ background: 'none', border: 'none', color: '#EF4444', fontSize: '0.9rem', cursor: 'pointer' }}>
               Vaciar
             </button>
             <button onClick={() => setMostrarResumen(true)} className="btn btn-primary" style={{ padding: '0.25rem 0.75rem', fontSize: '0.9rem' }}>
               Finalizar
             </button>
          </div>
        )}
      </div>

      {/* Lista de Productos */}
      <div className="grid-responsive" style={{ paddingBottom: '80px' }}>
        {carrito.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)', border: '2px dashed var(--border-light)', borderRadius: 'var(--radius-lg)', gridColumn: '1/-1' }}>
            <p>El carrito está vacío.</p>
            <button 
              onClick={() => setMostrarFormulario(true)}
              className="btn btn-primary"
              style={{ marginTop: '1rem' }}
            >
              Comenzar a Escanear/Agregar
            </button>
          </div>
        ) : (
          [...carrito].reverse().map((item) => (
            <div key={item.id} className="card" style={{ display: 'flex', flexDirection: 'column', padding: '1rem', marginBottom: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.5rem' }}>
                <div>
                  <h4 style={{ margin: 0 }}>{item.descripcion}</h4>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', background: '#F3F4F6', padding: '0.1rem 0.4rem', borderRadius: '4px' }}>
                    {item.marca}
                  </span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--primary)' }}>
                    {formatoMoneda.format(parseFloat(item.precio) * parseFloat(item.cantidad))}
                  </span>
                </div>
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                <span>{item.cantidad} {item.unidad} x ${item.precio}</span>
                <button 
                  onClick={() => eliminarProducto(item.id)}
                  style={{ background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer', padding: '0.25rem' }}
                >
                  Eliminar
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Botón Flotante de Agregar */}
      <button 
        onClick={() => setMostrarFormulario(true)}
        style={{
          position: 'fixed',
          bottom: '90px', // Encima del nav
          right: '1.5rem',
          backgroundColor: 'var(--accent)',
          color: 'white',
          width: '3.5rem',
          height: '3.5rem',
          borderRadius: '50%',
          border: 'none',
          boxShadow: 'var(--shadow-lg)',
          fontSize: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          zIndex: 15
        }}
      >
        +
      </button>

      {mostrarFormulario && (
        <FormularioProducto 
          alGuardar={(producto) => {
            agregarProducto(producto);
            setMostrarFormulario(false);
          }}
          alCancelar={() => setMostrarFormulario(false)}
        />
      )}

      {mostrarResumen && (
        <ResumenCompra alCerrar={() => setMostrarResumen(false)} />
      )}
    </div>
  );
}
