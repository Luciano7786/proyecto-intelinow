import { useState } from 'react';
import { usarCompras } from '../context/ContextoCompras';

export default function GestionGrupos({ cerrar }) {
  const { 
    grupoActual, 
    unirseAGrupo, 
    misGrupos, 
    crearNuevoGrupo, 
    cambiarDeGrupo,
    actualizarNombreLista,
    salirDeLista,
    refrescarGrupos
  } = usarCompras();

  const [nuevoGrupoId, setNuevoGrupoId] = useState('');
  const [nombreNuevoGrupo, setNombreNuevoGrupo] = useState('');
  const [tab, setTab] = useState('mis-grupos'); 

  const [mensaje, setMensaje] = useState({ tipo: '', texto: '' });
  
  // Estado para Edición
  const [editandoId, setEditandoId] = useState(null);
  const [nombreEdicion, setNombreEdicion] = useState('');

  const copiarCodigo = (codigo) => {
    navigator.clipboard.writeText(codigo);
    setMensaje({ tipo: 'exito', texto: "Código copiado" });
    setTimeout(() => setMensaje({ tipo: '', texto: '' }), 2000);
  };

  const manejarCrear = async (e) => {
      e.preventDefault();
      if (!nombreNuevoGrupo.trim()) return;
      
      const id = await crearNuevoGrupo(nombreNuevoGrupo.trim());
      if (id) {
          setMensaje({ tipo: 'exito', texto: "Grupo creado exitosamente" });
          setNombreNuevoGrupo('');
          setTab('mis-grupos'); 
      }
  };

  const manejarUnirse = async (e) => {
    e.preventDefault();
    if (!nuevoGrupoId.trim()) return;

    if (misGrupos.some(g => g.id === nuevoGrupoId)) {
        setMensaje({ tipo: 'error', texto: "Ya perteneces a este grupo." });
        return;
    }

    const resultado = await unirseAGrupo(nuevoGrupoId.trim());
    if (resultado) {
        setMensaje({ tipo: 'exito', texto: "¡Te has unido al grupo exitosamente!" });
        setNuevoGrupoId('');
        setTab('mis-grupos');
    } else {
        setMensaje({ tipo: 'error', texto: "Código inválido o error al unir." });
    }
  };

  // Manejadores Edición
  const iniciarEdicion = (grupo) => {
      setEditandoId(grupo.id);
      setNombreEdicion(grupo.nombre);
  };

  const guardarEdicion = async () => {
      if (!nombreEdicion.trim()) return;
      const exito = await actualizarNombreLista(editandoId, nombreEdicion.trim());
      if (exito) {
          setEditandoId(null);
          setMensaje({ tipo: 'exito', texto: "Nombre actualizado" });
      }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000
    }}>
      <div style={{
        backgroundColor: 'var(--bg-card)',
        padding: '1.5rem',
        borderRadius: '1rem',
        width: '90%',
        maxWidth: '450px',
        position: 'relative',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
        maxHeight: '85vh',
        overflowY: 'auto'
      }}>
        {/* Cabecera con Botón de Refresco y Cerrar */}
        <div style={{ position: 'absolute', top: '1rem', right: '1rem', display: 'flex', gap: '0.5rem' }}>
            <button 
              onClick={() => { 
                refrescarGrupos(); 
                setMensaje({ tipo: 'exito', texto: 'Lista actualizada' }); 
                setTimeout(() => setMensaje({}), 1000); 
              }}
              style={{
                background: 'none',
                border: 'none',
                fontSize: '1.2rem',
                cursor: 'pointer',
                color: 'var(--primary)', // Color primario o destacado
                padding: '0 0.5rem'
              }}
              title="Actualizar Lista"
            >
              🔄
            </button>
            <button 
              onClick={cerrar}
              style={{
                background: 'none',
                border: 'none',
                fontSize: '1.5rem',
                cursor: 'pointer',
                color: 'var(--text-secondary)',
                lineHeight: '1'
              }}
              title="Cerrar"
            >
              ×
            </button>
        </div>

        <h2 style={{ textAlign: 'center', marginBottom: '1rem', color: 'var(--text-main)', marginTop: '0.5rem' }}>
          Gestionar Listas
        </h2>

        {/* Tabs */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border-color)', marginBottom: '1rem' }}>
            <button 
                onClick={() => setTab('mis-grupos')}
                style={{
                    flex: 1, padding: '0.5rem', background: 'none', border: 'none',
                    borderBottom: tab === 'mis-grupos' ? '2px solid var(--primary)' : '2px solid transparent',
                    color: tab === 'mis-grupos' ? 'var(--primary)' : 'var(--text-secondary)',
                    fontWeight: tab === 'mis-grupos' ? 'bold' : 'normal',
                    cursor: 'pointer'
                }}
            >
                Mis Listas
            </button>
            <button 
                onClick={() => setTab('crear')}
                style={{
                    flex: 1, padding: '0.5rem', background: 'none', border: 'none',
                    borderBottom: tab === 'crear' ? '2px solid var(--primary)' : '2px solid transparent',
                    color: tab === 'crear' ? 'var(--primary)' : 'var(--text-secondary)',
                    fontWeight: tab === 'crear' ? 'bold' : 'normal',
                    cursor: 'pointer'
                }}
            >
                Nueva
            </button>
            <button 
                onClick={() => setTab('unirse')}
                style={{
                    flex: 1, padding: '0.5rem', background: 'none', border: 'none',
                    borderBottom: tab === 'unirse' ? '2px solid var(--primary)' : '2px solid transparent',
                    color: tab === 'unirse' ? 'var(--primary)' : 'var(--text-secondary)',
                    fontWeight: tab === 'unirse' ? 'bold' : 'normal',
                    cursor: 'pointer'
                }}
            >
                Unirse
            </button>
        </div>

        {mensaje.texto && (
             <div style={{ 
                 padding: '0.5rem', 
                 marginBottom: '1rem', 
                 borderRadius: '0.25rem',
                 backgroundColor: mensaje.tipo === 'error' ? '#FECACA' : '#D1FAE5',
                 color: mensaje.tipo === 'error' ? '#DC2626' : '#059669',
                 fontSize: '0.9rem',
                 textAlign: 'center'
             }}>
                 {mensaje.texto}
             </div>
        )}

        {/* CONTENIDO */}

        {tab === 'mis-grupos' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {misGrupos.map(grupo => (
                    <div 
                        key={grupo.id}
                        onClick={() => cambiarDeGrupo(grupo.id)}
                        style={{
                            padding: '0.75rem',
                            borderRadius: '0.5rem',
                            border: `2px solid ${grupoActual === grupo.id ? 'var(--primary)' : 'var(--border-color)'}`,
                            backgroundColor: grupoActual === grupo.id ? 'var(--bg-input)' : 'transparent',
                            cursor: 'pointer',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap'
                        }}
                    >
                        {/* Info o Edición */}
                        <div style={{ flex: 1, minWidth: '150px' }}>
                            {editandoId === grupo.id ? (
                                <div onClick={(e) => e.stopPropagation()} style={{ display: 'flex', gap: '0.5rem' }}>
                                    <input 
                                        autoFocus
                                        value={nombreEdicion}
                                        onChange={(e) => setNombreEdicion(e.target.value)}
                                        style={{ 
                                            padding: '0.25rem', borderRadius: '0.25rem', 
                                            border: '1px solid var(--primary)', width: '100%' 
                                        }}
                                    />
                                    <button onClick={guardarEdicion} style={{cursor: 'pointer'}}>💾</button>
                                    <button onClick={() => setEditandoId(null)} style={{cursor: 'pointer'}}>❌</button>
                                </div>
                            ) : (
                                <>
                                    <span style={{ fontWeight: 'bold', display: 'block', color: 'var(--text-main)' }}>
                                        {grupo.nombre}
                                    </span>
                                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                        {grupo.miembros?.length || 1} miembro(s)
                                    </span>
                                </>
                            )}
                        </div>

                        {/* Botones Acción */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            {grupoActual === grupo.id && !editandoId && (
                                <span style={{ color: 'var(--primary)', fontSize: '0.7rem', fontWeight: 'bold' }}>ACTIVA</span>
                            )}
                            
                            {!editandoId && (
                                <>
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); copiarCodigo(grupo.id); }}
                                        title="Copiar ID"
                                        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem' }}
                                    >
                                        🔗
                                    </button>
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); iniciarEdicion(grupo); }}
                                        title="Editar Nombre"
                                        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem' }}
                                    >
                                        ✏️
                                    </button>
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); salirDeLista(grupo.id); }}
                                        title="Salir / Eliminar"
                                        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem' }}
                                    >
                                        🗑️
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        )}

        {tab === 'crear' && (
             <form onSubmit={manejarCrear}>
                 <div style={{ marginBottom: '1rem' }}>
                     <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-main)' }}>Nombre de la Lista</label>
                     <input 
                         type="text" 
                         value={nombreNuevoGrupo}
                         onChange={(e) => setNombreNuevoGrupo(e.target.value)}
                         placeholder="Ej: Cumpleaños Papá"
                         style={{
                             width: '100%', padding: '0.75rem', borderRadius: '0.5rem',
                             border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)',
                             color: 'var(--text-main)'
                         }}
                     />
                 </div>
                 <button type="submit" className="btn-primary" disabled={!nombreNuevoGrupo.trim()} style={{ width: '100%' }}>
                     + Crear Lista
                 </button>
             </form>
        )}

        {tab === 'unirse' && (
            <form onSubmit={manejarUnirse}>
                <div style={{ marginBottom: '1rem' }}>
                     <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-main)' }}>Código de Invitación</label>
                     <input 
                         type="text" 
                         value={nuevoGrupoId}
                         onChange={(e) => setNuevoGrupoId(e.target.value)}
                         placeholder="Pegar ID aquí..."
                         style={{
                             width: '100%', padding: '0.75rem', borderRadius: '0.5rem',
                             border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)',
                             color: 'var(--text-main)'
                         }}
                     />
                 </div>
                 <button type="submit" className="btn-primary" disabled={!nuevoGrupoId.trim()} style={{ width: '100%' }}>
                     Unirse
                 </button>
            </form>
        )}
      </div>
    </div>
  );
}
