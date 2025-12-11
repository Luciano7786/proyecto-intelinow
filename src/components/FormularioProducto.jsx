import { useState, useEffect } from 'react';
import { usarCompras } from '../context/ContextoCompras';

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
  const { obtenerProductosPrevios, stock } = usarCompras();
  const sugerencias = obtenerProductosPrevios(); // Array de strings
  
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

  // Auto-completar stock si existe
  useEffect(() => {
      if (!datosFormulario.descripcion) return;
      const term = datosFormulario.descripcion.toLowerCase().trim();
      const itemStock = stock.find(s => s.nombreNormalizado === term);
      
      if (itemStock && itemStock.cantidad !== datosFormulario.disponibleEnCasa) {
          setDatosFormulario(prev => ({ 
              ...prev, 
              disponibleEnCasa: itemStock.cantidad 
          }));
      }
  }, [datosFormulario.descripcion, stock]);



  const manejarCambio = (e) => {
    const { name, value } = e.target;
    setDatosFormulario(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const consultarStock = (e) => {
    e.preventDefault();
    if (!datosFormulario.descripcion) return;

    const term = datosFormulario.descripcion.toLowerCase().trim();
    const itemStock = stock.find(s => s.nombreNormalizado === term);
    
    if (itemStock) {
        setDatosFormulario(prev => ({ 
            ...prev, 
            disponibleEnCasa: itemStock.cantidad 
        }));
        // Feedback visual sutil (opcional: podrías usar un toast, pero el cambio de valor es visible)
        alert(`Stock encontrado: ${itemStock.cantidad} ${itemStock.unidad || ''}`);
    } else {
        alert('No se encontró stock registrado para este producto.');
        setDatosFormulario(prev => ({ 
            ...prev, 
            disponibleEnCasa: 0 
        }));
    }
  };

  const manejarEnvio = (e) => {
    e.preventDefault();
    if (!datosFormulario.descripcion || !datosFormulario.precio) {
      alert('Descripción y Precio son obligatorios');
      return;
    }
    
    // No actualizamos stock automáticamente al guardar en la lista/carrito
    // Solo si el usuario lo hace explícitamente con el botón 📦❓
    // actualizarStock(datosFormulario, datosFormulario.disponibleEnCasa, datosFormulario.unidad);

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
                  style={{ width: '100%' }} 
               />
            </div>
            <datalist id="sugerencias-productos">
               {sugerencias.map((item, index) => (
                 <option key={index} value={item} />
               ))}
            </datalist>
          </div>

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
              <input type="number" name="cantidad" value={datosFormulario.cantidad} onChange={manejarCambio} className="input" style={{ width: '100%' }} step="0.001" min="0" />
            </div>
          </div>

          {/* Metrics Card Removed */}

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

          <div className="input-group">
              <label className="label">Stock Actual</label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input 
                    type="number" 
                    name="disponibleEnCasa" 
                    value={datosFormulario.disponibleEnCasa} 
                    onChange={manejarCambio} 
                    className="input" 
                    step="0.001" 
                    min="0" 
                    placeholder="Opcional"
                    style={{ flex: 1 }}
                  />
                  <button 
                    type="button"
                    onClick={consultarStock}
                    className="btn btn-secondary"
                    style={{ padding: '0 1rem', fontSize: '1.2rem' }}
                    title="Consultar Stock Disponible"
                  >
                    📦❓
                  </button>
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
