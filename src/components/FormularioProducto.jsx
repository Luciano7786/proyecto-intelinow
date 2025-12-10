import { useState } from 'react';
import { usarCompras } from '../context/ContextoCompras';
import EscanerCodigoBarras from './EscanerCodigoBarras';

const CATEGORIAS = [
  'Almacén', 'Frescos', 'Bebidas', 'Limpieza', 
  'Perfumería', 'Carne', 'Verdulería', 'Panadería', 'Otros'
];

// Ponderación de Calidad para la fórmula
const PUNTAJES_CALIDAD = {
  'excelente': 3,
  'buena': 2,
  'regular': 1
};

export default function FormularioProducto({ alGuardar, alCancelar }) {
  const { obtenerProductosPrevios } = usarCompras();
  const sugerencias = obtenerProductosPrevios(); // Array de strings
  const [mostrarEscaner, setMostrarEscaner] = useState(false);
  const [datosFormulario, setDatosFormulario] = useState({
    descripcion: '',
    marca: '',
    precio: '',
    categoria: 'Almacén',
    cantidad: 1,
    unidad: 'unidad', // unidad, kg, litro
    prioridad: 'pronto', // urgente, pronto, no urgente
    calidad: 'buena', // buena, regular, excelente
    disponibleEnCasa: 0
  });

  // Fórmula: (PuntajeCalidad / PrecioUnitario) * FACTOR
  const calcularRelacion = () => {
    if (!datosFormulario.precio || !datosFormulario.cantidad || parseFloat(datosFormulario.precio) === 0) return null;
    
    const precioUnitario = parseFloat(datosFormulario.precio) / parseFloat(datosFormulario.cantidad);
    const calidadScore = PUNTAJES_CALIDAD[datosFormulario.calidad];
    
    const ratio = (calidadScore / precioUnitario) * 100;
    
    return {
      ratio: ratio.toFixed(2),
      unitario: precioUnitario.toFixed(2)
    };
  };

  const metricas = calcularRelacion();

  const manejarCambio = (e) => {
    const { name, value } = e.target;
    setDatosFormulario(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const manejarEnvio = (e) => {
    e.preventDefault();
    if (!datosFormulario.descripcion || !datosFormulario.precio) {
      alert('Descripción y Precio son obligatorios');
      return;
    }
    alGuardar(datosFormulario);
  };

  return (
    <div className="modal-overlay animate-fade-in">
      <div className="modal-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h3 style={{ fontSize: '1.25rem' }}>Nuevo Producto</h3>
          <button 
            onClick={alCancelar} 
            style={{ 
              background: 'var(--bg-body)', 
              border: 'none', 
              width: '2rem', height: '2rem', borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', color: 'var(--text-secondary)'
            }}
          >
            &times;
          </button>
        </div>

        <form onSubmit={manejarEnvio}>
          <div className="input-group">
            <label className="label">Descripción *</label>
            <div style={{ position: 'relative', flex: 1 }}>
               <input 
                  name="descripcion" 
                  value={datosFormulario.descripcion} 
                  onChange={manejarCambio} 
                  className="input" 
                  placeholder="Ej: Arroz largo fino" 
                  autoFocus 
                  list="sugerencias-productos"
                  style={{ paddingRight: '2.5rem' }} 
               />
               <button 
                 type="button" 
                 onClick={() => setMostrarEscaner(true)}
                 style={{ 
                   position: 'absolute', 
                   right: '5px', 
                   top: '50%', 
                   transform: 'translateY(-50%)', 
                   background: 'none', 
                   border: 'none', 
                   cursor: 'pointer',
                   fontSize: '1.2rem' 
                 }}
                 title="Escanear Código de Barras"
               >
                 📷
               </button>
            </div>
            <datalist id="sugerencias-productos">
               {sugerencias.map((item, index) => (
                 <option key={index} value={item} />
               ))}
            </datalist>
          </div>

          {mostrarEscaner && (
            <EscanerCodigoBarras 
              alDetectar={(codigo) => {
                setDatosFormulario(prev => ({ ...prev, descripcion: `Prod. ${codigo}`, categoria: 'Otros' }));
                setMostrarEscaner(false);
              }}
              alCerrar={() => setMostrarEscaner(false)}
            />
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="input-group">
              <label className="label">Marca</label>
              <input name="marca" value={datosFormulario.marca} onChange={manejarCambio} className="input" placeholder="Ej: Gallo" />
            </div>
            <div className="input-group">
              <label className="label">Categoría</label>
              <select name="categoria" value={datosFormulario.categoria} onChange={manejarCambio} className="select">
                {CATEGORIAS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
             <div className="input-group">
              <label className="label">Precio ($) *</label>
              <input type="number" name="precio" value={datosFormulario.precio} onChange={manejarCambio} className="input" placeholder="0.00" step="0.01" />
            </div>
            <div className="input-group">
              <label className="label">Cantidad</label>
              <div style={{ display: 'flex', gap: '0.25rem' }}>
                <input type="number" name="cantidad" value={datosFormulario.cantidad} onChange={manejarCambio} className="input" style={{ width: '60%' }} />
                <select name="unidad" value={datosFormulario.unidad} onChange={manejarCambio} className="select" style={{ width: '40%', padding: '0.5rem 0.25rem' }}>
                   <option value="unidad">un.</option>
                   <option value="kg">kg</option>
                   <option value="litro">L</option>
                </select>
              </div>
            </div>
          </div>

          <div className="card" style={{ backgroundColor: 'var(--bg-body)', padding: '0.75rem', marginBottom: '1rem', border: '1px solid var(--border-color)' }}>
             {metricas ? (
               <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                   <span className="label" style={{ marginBottom: 0 }}>Precio Unitario:</span>
                   <strong>${metricas.unitario} / {datosFormulario.unidad}</strong>
                 </div>
                 <div style={{ 
                   display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                   marginTop: '0.5rem', paddingTop: '0.5rem', borderTop: '1px dashed var(--border-color)'
                 }}>
                   <span className="label" style={{ marginBottom: 0, color: 'var(--primary)' }}>💎 Relación Calidad-Precio:</span>
                   <strong style={{ fontSize: '1.2rem', color: 'var(--primary)' }}>{metricas.ratio}</strong>
                 </div>
                 <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                   (Más alto es mejor)
                 </p>
               </div>
             ) : (
               <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'center' }}>
                 Ingresa precio y cantidad para ver el análisis.
               </p>
             )}
          </div>

          <div className="input-group">
            <label className="label">Prioridad</label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {['urgente', 'pronto', 'no urgente'].map(p => (
                <button
                  key={p}
                  type="button"
                  className={`btn ${datosFormulario.prioridad === p ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setDatosFormulario({...datosFormulario, prioridad: p})}
                  style={{ flex: 1, textTransform: 'capitalize', fontSize: '0.8rem' }}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="input-group">
              <label className="label">Calidad Percibida</label>
              <select name="calidad" value={datosFormulario.calidad} onChange={manejarCambio} className="select">
                <option value="buena">Buena</option>
                <option value="regular">Regular</option>
                <option value="excelente">Excelente</option>
              </select>
            </div>
            <div className="input-group">
              <label className="label">Disp. en Casa</label>
              <input type="number" name="disponibleEnCasa" value={datosFormulario.disponibleEnCasa} onChange={manejarCambio} className="input" />
            </div>
          </div>

          <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem' }}>
            <button type="button" onClick={alCancelar} className="btn btn-secondary" style={{ flex: 1 }}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" style={{ flex: 2 }}>
              Guardar Producto
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
