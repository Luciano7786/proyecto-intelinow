import { useState } from 'react';
import { formatearMoneda } from '../utils/formateadores';
import { usarCompras } from '../context/ContextoCompras';
import FormularioProducto from '../components/FormularioProducto';
import ControlPresupuesto from '../components/ControlPresupuesto';
import AnalisisGastos from '../components/AnalisisGastos';
import ResumenCompra from '../components/ResumenCompra';
import TarjetaProducto from '../components/TarjetaProducto';
import BotonFlotante from '../components/BotonFlotante';

export default function ModoSupermercado() {
  const { carrito, totalGasto, agregarProducto, eliminarProducto, limpiarCarrito } = usarCompras();
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [itemEditando, setItemEditando] = useState(null);
  const [mostrarAnalisis, setMostrarAnalisis] = useState(false);
  const [mostrarResumen, setMostrarResumen] = useState(false);

  // Lógica de Categorización
  const prioritarios = carrito.filter(i => i.prioridad === 'urgente' || i.prioridad === 'pronto');
  const noPrioritarios = carrito.filter(i => i.prioridad === 'no urgente');

  const renderLista = (lista, titulo, esRojo = false) => (
    <div style={{ 
        marginBottom: '2rem',
        border: esRojo ? '2px solid #FECACA' : 'none',
        borderRadius: '1rem',
        backgroundColor: esRojo ? '#FEF2F2' : 'transparent',
        padding: esRojo ? '1rem' : '0'
    }}>
        {titulo && <h4 style={{ 
            color: esRojo ? '#DC2626' : 'var(--text-main)', 
            marginBottom: '1rem',
            borderBottom: esRojo ? '1px solid #FECACA' : 'none',
            paddingBottom: '0.5rem'
        }}>{titulo}</h4>}
        
        <div className="grid-responsive">
            {[...lista].reverse().map((item) => (
                <TarjetaProducto 
                    key={item.id} 
                    item={item} 
                    onEliminar={eliminarProducto} 
                    onEditar={(producto) => {
                        setItemEditando(producto);
                        setMostrarFormulario(true);
                    }}
                />
            ))}
        </div>
    </div>
  );

  return (
    <div className="animate-fade-in">
      {/* Encabezado Fijo: Totales y Presupuesto */}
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
            {formatearMoneda(totalGasto)}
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

      {/* Lista de Productos (Categorizada) */}
      <div style={{ paddingBottom: '80px' }}>
        {carrito.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)', border: '2px dashed var(--border-light)', borderRadius: 'var(--radius-lg)', gridColumn: '1/-1' }}>
            <p>El carrito está vacío.</p>
            <button 
              onClick={() => {
                setItemEditando(null);
                setMostrarFormulario(true);
              }}
              className="btn btn-primary"
              style={{ marginTop: '1rem' }}
            >
              Comenzar a Agregar
            </button>
          </div>
        ) : (
            <>
                {prioritarios.length > 0 && renderLista(prioritarios, '🚨 Prioridad Alta & Media')}
                {noPrioritarios.length > 0 && renderLista(noPrioritarios, '⏳ Productos No Urgentes', true)}
            </>
        )}
      </div>

      {/* Botón Flotante (Refactorizado) */}
      <BotonFlotante onClick={() => {
          setItemEditando(null);
          setMostrarFormulario(true);
      }} />

      {mostrarFormulario && (
        <FormularioProducto 
          valoresIniciales={itemEditando}
          alGuardar={(producto) => {
            agregarProducto(producto);
            setMostrarFormulario(false);
            setItemEditando(null);
          }}
          alCancelar={() => {
            setMostrarFormulario(false);
            setItemEditando(null);
          }}
        />
      )}

      {mostrarResumen && (
        <ResumenCompra alCerrar={() => setMostrarResumen(false)} />
      )}
    </div>
  );
}
