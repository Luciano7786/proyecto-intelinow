import { useState, useEffect } from 'react';
import { auth } from '../services/firebase.config';
import { onAuthStateChanged } from 'firebase/auth';
import { ServicioGrupos } from '../services/servicio.grupos';

export const useDatosUsuario = () => {
    const [usuario, setUsuario] = useState(null);
    const [perfil, setPerfil] = useState(null);
    const [cargandoPerfil, setCargandoPerfil] = useState(true);

    useEffect(() => {
        const desuscribir = onAuthStateChanged(auth, async (usuarioActual) => {
            setUsuario(usuarioActual);
            
            if (usuarioActual) {
                try {
                    let perfilDatos = await ServicioGrupos.obtenerPerfil(usuarioActual.uid);
                    
                    if (!perfilDatos) {
                        await ServicioGrupos.inicializarUsuario(usuarioActual.uid, usuarioActual.email);
                        perfilDatos = await ServicioGrupos.obtenerPerfil(usuarioActual.uid);
                    }
                    
                    if (perfilDatos) {
                        setPerfil(perfilDatos);
                    }
                } catch (e) {
                    console.error("Error cargando perfil:", e);
                } finally {
                    setCargandoPerfil(false);
                }
            } else {
                setPerfil(null);
                setCargandoPerfil(false);
            }
        });

        return () => desuscribir();
    }, []);

    const actualizarPerfil = async (datos) => {
        if (!usuario) return;
        try {
            setPerfil(prev => ({ ...prev, ...datos }));
            await ServicioGrupos.actualizarPerfilUsuario(usuario.uid, datos);
            return true;
        } catch (e) {
            console.error(e);
            return false;
        }
    };

    return { usuario, perfil, cargandoPerfil, actualizarPerfil };
};
