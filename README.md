# 🛒 InteliNow - Asistente de Compras Inteligente

**InteliNow** es una aplicación web progresiva (PWA) diseñada para revolucionar la gestión de compras del hogar. Permite a familias y grupos de convivencia gestionar listas compartidas en tiempo real, controlar su presupuesto y analizar sus hábitos de consumo, todo bajo una arquitectura de seguridad de grado militar.

![Status](https://img.shields.io/badge/Status-Producción-green) ![Security](https://img.shields.io/badge/Security-High-blue) ![PWA](https://img.shields.io/badge/PWA-Ready-purple)

---

## 🚀 Funcionalidades Principales

- **👥 Listas Compartidas en Tiempo Real**: Crea grupos (ej. "Casa", "Oficina") y comparte la lista de compras. Los cambios se sincronizan al instante entre todos los miembros.
- **📡 Modo Offline Robusto**: ¿Sin señal en el súper? No hay problema. La app funciona 100% offline y sincroniza los datos cuando recuperas la conexión.
- **💰 Control de Presupuesto con Gamificación**: Establece límites de gasto y recibe alertas preventivas. Gana "logros" visuales al ahorrar mes a mes.
- **📊 Análisis Inteligente**: Gráficos interactivos que desglosan tus gastos por categoría y analizan la relación calidad-precio de los productos.
- **🔐 Seguridad Avanzada**: Sistema fortificado con 6 capas de seguridad (Anti-Bots, Encriptación, Bloqueo de IP local, etc.).

---

## 🛠️ Stack Tecnológico

Hemos elegido tecnologías modernas para garantizar velocidad, escalabilidad y seguridad.

| Tecnología         | Rol                  | ¿Por qué la elegimos?                                                                                                              |
| :----------------- | :------------------- | :--------------------------------------------------------------------------------------------------------------------------------- |
| **React 19**       | Frontend UI          | Componentes funcionales rápidos, Hooks modernos (`useCallback`, `useContext`) y ecosistema maduro.                                 |
| **Vite**           | Build Tool           | Tiempos de arranque instantáneos y Hot Module Replacement (HMR) ultrarrápido para desarrollo.                                      |
| **Firebase (v12)** | Backend as a Service | Provee **Auth** (Identidad), **Firestore** (DB NoSQL Realtime con soporte Offline) y **Hosting** seguro sin configurar servidores. |
| **Chart.js**       | Visualización        | Librería ligera para renderizar gráficos de donas y barras sin impactar el rendimiento.                                            |
| **Vite PWA**       | Progresividad        | Convierte la web en una app instalable en Android/iOS con soporte offline real vía Service Workers.                                |

---

## 🔒 Arquitectura de Seguridad (The Wall)

Este proyecto no es solo funcional, es **blindado**. Hemos implementado una defensa en profundidad:

1.  **Strict Auth Flow**: Bloqueo total de la app hasta verificar el email del usuario.
2.  **Honeypot**: Trampas invisibles en el registro para detectar y bloquear bots silenciosamente.
3.  **Rate Limiting**: Bloqueo temporal de IP/Usuario tras 3 intentos fallidos de login.
4.  **Content Security Policy (CSP)**: Cabeceras estrictas que impiden la inyección de scripts maliciosos (XSS).
5.  **Anti-Clickjacking**: Frame-busters que impiden que la app sea ejecutada dentro de iframes externos.
6.  **Firestore Rules**: Reglas de validación de tipos y propiedad a nivel de base de datos (Backend Enforcement).

---

## 💻 Guía de Instalación y Despliegue

### Requisitos Previos

- Node.js (v18 o superior)
- NPM o Yarn
- Una cuenta de Google (para Firebase)

### 1. Clonar el Repositorio

```bash
git clone https://github.com/tu-usuario/proyecto-intelinow.git
cd proyecto-intelinow
```

### 2. Instalar Dependencias

```bash
npm install
```

### 3. Configurar Variables de Entorno

Crea un archivo `.env` o edita `src/services/firebase.config.js` con las credenciales de tu proyecto Firebase:

```javascript
const firebaseConfig = {
  apiKey: "TU_API_KEY",
  authDomain: "tu-proyecto.firebaseapp.com",
  projectId: "tu-proyecto",
  // ... resto de credenciales
};
```

### 4. Ejecutar en Desarrollo

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`.

### 5. Compilar para Producción

```bash
npm run build
```

Esto generará la carpeta `dist/` optimizada y lista para desplegar.

### 6. Desplegar (Opcional)

Si tienes Firebase CLI instalado:

```bash
firebase deploy
```

---

## 📱 Notas sobre PWA

Para probar la instalación en móvil, debes servir la app bajo **HTTPS** (o localhost). En producción (Firebase Hosting), la opción "Instalar App" aparecerá automáticamente en el navegador.

---

**Desarrollado con ❤️ y 🔒 por el equipo de InteliNow.**
