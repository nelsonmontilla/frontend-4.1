# Informe Técnico de Despliegue, Seguridad y Ejecución del Sistema Fullstack

**Proyecto:** Sistema de Inventario, Tienda Web y Gestor Editorial (UVM Shop)  
**Versión:** 4.1.0 (Protección de Rutas, Vistas, Reverse Proxy y Tiny Editor)  
**Fecha de Actualización:** Noviembre 2026  
**Entorno de Ejecución:** Nginx (Servidor Web / Reverse Proxy) · React 19 + React Router + Vite (Frontend) · Node.js + Express 5 (Backend) · MongoDB Atlas (Base de Datos)

---

## 1. Arquitectura y Stack Tecnológico (Etapa 4.1)

El sistema opera bajo una arquitectura de **tres capas** con defensa en profundidad, donde **Nginx** actúa como puerta de enlace única para servir el compilado estático de React y enrutar de forma segura las peticiones REST hacia Express:

```mermaid
flowchart LR
    subgraph Perimetro["Capa Web / Red: Nginx (Puertos 80 y 8080)"]
        SecHeaders["Cabeceras HTTP Seguras + server_tokens off"]
        RateLimit["Rate Limiting (auth_limit 10r/m | api_limit 120r/m)"]
        StaticSPA["Archivos Estáticos (../frontend-4.1/dist + try_files SPA)"]
    end

    subgraph Cliente["Frontend SPA (React 19 + React Router + Redux)"]
        RouterGuard["React Router + RutaProtegida.jsx + ProtegerAcceso.jsx"]
        TinyCMS["Admin Manager — Tiny Editor (TinyMCE Local + DOMPurify)"]
        StoreHooks["Redux Toolkit (6 Slices) + 7 Custom Hooks Protegidos"]
        AxiosClient["Cliente Axios con Interceptor JWT (/api)"]
        RouterGuard --> StoreHooks
        TinyCMS --> StoreHooks
        StoreHooks --> AxiosClient
    end

    subgraph Servidor["Backend REST (Node.js + Express 5 - Puerto 5000)"]
        ServerHardening["CORS Lista Blanca + Rate Limiter en Memoria"]
        AuthMW["Middlewares: proteger, soloAdmin, propietarioOAdmin"]
        Controllers["Controladores (Whitelist + Escape Regex + sanitizarHtml)"]
        Models["Modelos Mongoose (5 Entidades)"]
        ServerHardening --> AuthMW --> Controllers --> Models
    end

    subgraph BaseDatos["Capa de Persistencia Cloud"]
        Atlas[("MongoDB Atlas Cluster")]
    end

    StaticSPA --> RouterGuard
    AxiosClient -- "HTTP /api/* (Puerto 8080)" --> RateLimit
    RateLimit -- "Reverse Proxy 127.0.0.1:5000" --> ServerHardening
    Models -- "TLS / SSL" --> Atlas
```

### Componentes de Software
* **Capa Perimetral (Nginx):**
  * Servidor web estático con compresión `gzip` y soporte de rutas profundas SPA (`try_files $uri $uri/ /index.html;`).
  * *Reverse Proxy* hacia `http://127.0.0.1:5000/api/` preservando `X-Real-IP` y `X-Forwarded-For`.
  * Mitigación de fuerza bruta (`limit_req_zone`: `10 req/min` en login/registro y `120 req/min` en API general, respondiendo `429`).
  * Cabeceras `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy` y `server_tokens off`.
* **Frontend (`frontend-4.1`):**
  * ** Librería y Empaquetador:** React 19 + Vite 8.
  * **Enrutamiento y Guards:** `react-router-dom` (`<BrowserRouter>`, `<Routes>`, `<Route>`, `<Navigate>`, `<NavLink>`), `RutaProtegida.jsx` y `ProtegerAcceso.jsx`.
  * **Gestor Editorial (CMS):** **TinyMCE 8 autoalojado** (`tinymce` + `@tinymce/tinymce-react` + `setupTinymce.js` + `skin.min.css`) y **`DOMPurify`** contra XSS.
  * **Estado Global y Hooks:** Redux Toolkit (`auth`, `productos`, `categorias`, `favoritos`, `contenidos`, `ui`) y 7 *custom hooks* con validaciones preventivas de rol y propiedad.
  * **Estilos:** Bootstrap 5, React-Bootstrap 2 y Tailwind CSS 4.
* **Backend (`backend-4.1`):**
  * **Runtime y Framework:** Node.js + Express 5.
  * **ODM y Persistencia:** Mongoose 9 sobre **MongoDB Atlas** (5 colecciones: `usuarios`, `productos`, `categorias`, `favoritos`, `contenidos`).
  * **Seguridad:** `jsonwebtoken`, `bcryptjs`, `express-validator`, middlewares `proteger`, `soloAdmin` y `propietarioOAdmin` (anti-IDOR), `escaparRegex()` (anti-ReDoS) y `sanitizarHtml()` (anti-XSS almacenado).
  * **Pruebas Automatizadas:** Runner nativo `node:test` (`npm test` con 8 escenarios de seguridad).

---

## 2. Estructura de Carpetas del Ecosistema 4.1

```text
📁 4.1 proteccion/
├── 📄 iniciar-todo.bat                         # Arranque automático (Backend + Build + Nginx)
├── 📄 detener-todo.bat                         # Detención limpia de Nginx y servidor.js
├── 📄 README.md                                # Informe técnico general del ecosistema
│
├── 📁 nginx-/                                  # SERVIDOR WEB Y REVERSE PROXY
│   ├── 📁 conf/
│   │   └── 📄 nginx.conf                       # Puertos 80/8080, proxy /api/, rate limit y cabeceras
│   ├── 📄 nginx.exe                            # Binario portable para Windows
│   └── 📄 README.md
│
├── 📁 backend-4.1/                             # BACKEND API REST
│   ├── 📁 controladores/                       # admin, auth, producto, categoria, usuario, favoritos, contenido
│   ├── 📁 middlewares/                         # authMiddleware.js (proteger, soloAdmin, propietarioOAdmin)
│   ├── 📁 modelos/                             # Usuario, Producto, Categoria, Favoritos, Contenido
│   ├── 📁 rutas/                               # Endpoints REST protegidos por rol y propiedad
│   ├── 📁 test/                                # Suite automatizada (seguridadRutas.test.js, etc.)
│   ├── 📄 config.env                           # Variables de entorno locales (no versionado)
│   └── 📄 servidor.js                          # Entrada Express, CORS lista blanca y rate limiter
│
└── 📁 frontend-4.1/                            # FRONTEND SPA
    ├── 📁 dist/                                # Build de producción servido por Nginx
    ├── 📁 src/
    │   ├── 📁 componentes/                     # RutaProtegida, ProtegerAcceso, TinyEditorAdmin, Modales...
    │   ├── 📁 hooks/                           # 7 Custom Hooks (useAuth, useProductos, useContenidos...)
    │   ├── 📁 servicios/                       # api.js (Axios + interceptor Bearer JWT)
    │   ├── 📁 store/                           # Redux Store y 6 Slices
    │   ├── 📁 views/                           # 9 Vistas (incluye AdminManagerView — Tiny Editor)
    │   ├── 📄 App.jsx                          # Árbol de rutas <Routes> y redirección contextual
    │   └── 📄 main.jsx                         # Provider de Redux + <BrowserRouter>
    ├── 📄 Informe_actividad_4.1.docx           # Informe académico actualizado en Word
    └── 📄 INFORME_TECNICO_DESPLIEGUE.md        # Este documento
```

---

## 3. Configuración de Variables de Entorno (`backend-4.1/config.env`)

Ubicación: `backend-4.1/config.env` (puedes partir de `backend-4.1/.env.example`):

```env
# Conexión a MongoDB Atlas
MONGO_URI=mongodb+srv://<usuario>:<password>@cluster0.tzxceqf.mongodb.net/BD?retryWrites=true&w=majority
PORT=5000

# Cuenta inicial de administrador
ADMIN_USERNAME=admin
ADMIN_NOMBRE=Admin
ADMIN_EMAIL=admin@invsis.com
ADMIN_PASSWORD=admin
ADMIN_ROL=admin

# Configuración JWT
JWT_SECRET=uvmpanas1337
JWT_EXPIRE=30d
```

> [!IMPORTANT]
> **Acceso de Red en MongoDB Atlas:**  
> Verifica en **MongoDB Atlas > Network Access** que tu IP actual (o `0.0.0.0/0` para pruebas académicas) esté permitida.

---

## 4. Procedimiento de Ejecución Local

### Opción A: Inicio unificado con un clic (Recomendado en Windows)
1. Desde la carpeta raíz `4.1 proteccion`, ejecuta **`iniciar-todo.bat`**.
   * Instala dependencias si faltan, compila `frontend-4.1/dist` si no existe, inicia `backend-4.1` en el puerto `5000`, valida `nginx.conf` e inicia/recarga **Nginx** en los puertos `80` y `8080`.
2. Abre en el navegador: **`http://localhost:8080`** (o `http://localhost`).
3. Para apagar todos los servicios, ejecuta **`detener-todo.bat`**.

---

### Opción B: Ejecución manual de Producción Local (Backend + Nginx)

1. **Iniciar Backend (Terminal 1):**
   ```powershell
   cd backend-4.1
   npm install
   npm start
   ```
   *Salida esperada:* `Conectado a MongoDB Atlas correctamente` y `Servidor corriendo en http://localhost:5000`.

2. **Compilar Frontend (Terminal 2):**
   ```powershell
   cd frontend-4.1
   npm install
   npm run build
   ```

3. **Validar e iniciar Nginx (Terminal 2):**
   ```powershell
   cd ..\nginx-
   .\nginx.exe -t
   .\nginx.exe
   ```

4. **Verificar en navegador:**
   * Aplicación SPA: `http://localhost:8080/`
   * Salud del API vía Proxy: `http://localhost:8080/api/health`

---

### Opción C: Modo Desarrollo Frontend con Vite (Hot Reload)
Si estás editando componentes de React y deseas recarga instantánea sin recompilar `dist/`:
```powershell
cd frontend-4.1
npm run dev
```
Disponible en `http://localhost:5173/` (el archivo `vite.config.js` redirige automáticamente `/api` hacia `http://127.0.0.1:5000`). Si compilas cambios nuevos para verlos en Nginx (`:8080`), ejecuta `npm run build` y presiona `Ctrl + F5` en el navegador.

---

## 5. Verificación de Rutas Protegidas, Credenciales y Tiny Editor

### Credenciales de Administrador
* **Email:** `admin@invsis.com`
* **Contraseña:** `admin`

### Comprobación funcional de protecciones (Etapa 4.1)
1. **Rutas protegidas en React Router (`RutaProtegida.jsx`):**
   * Visitar `http://localhost:8080/favoritos` o `http://localhost:8080/usuarios` sin iniciar sesión redirige a `/tienda`, despliega el modal de login y, tras autenticarse, devuelve a la ruta solicitada.
   * Visitar `/usuarios` o `/tiny-editor` con una cuenta de rol `usuario` muestra la vista `/acceso-denegado` (`403 — Acceso Restringido`).
2. **Módulo Admin Manager — Tiny Editor (`/tiny-editor`):**
   * Iniciar sesión como `admin` y entrar a **📝 Admin Manager (Tiny Editor)** en la barra lateral.
   * Seleccionar cualquiera de los bloques dinámicos (**Inicio**, **Sobre Nosotros** o **Avisos en Tienda**) o crear uno nuevo con **➕ Nuevo Bloque Editorial**.
   * Editar el contenido enriquecido en la caja de **TinyMCE**, revisar la *Vista Previa Segura (DOMPurify)* y pulsar **💾 Guardar Cambios**.
3. **Ejecución de pruebas automatizadas de seguridad (`8/8`):**
   ```powershell
   cd backend-4.1
   npm test
   ```

---

## 6. Diagnóstico de Incidencias Frecuentes (Troubleshooting)

| Síntoma / Error | Causa Probable | Solución Técnica |
|---|---|---|
| `No se pudo conectar a MongoDB Atlas` | Sin conexión a internet o IP no autorizada en Atlas. | Revisar conexión y habilitar `0.0.0.0/0` en **MongoDB Atlas > Network Access**. |
| `EADDRINUSE :::5000` al iniciar backend | Ya hay un proceso previo de `servidor.js` corriendo. | Ejecutar `detener-todo.bat` antes de volver a iniciar. |
| No se reflejan cambios visuales en `:8080` | Nginx sirve `frontend-4.1/dist` y el navegador guarda caché. | Ejecutar `npm run build` en `frontend-4.1` y recargar con **`Ctrl + F5`**. |
| Error `429 Too Many Requests` en login | Se superó el límite anti-fuerza bruta (`10 intentos/min`). | Esperar 60 segundos antes de reintentar el inicio de sesión. |
| `nginx: [emerg] bind() to 0.0.0.0:80 failed` | Otro servicio (IIS/Apache) ocupa el puerto `80`. | Usar `http://localhost:8080` o liberar el puerto `80`. |
