# Frontend 4.1 — Sistema de Inventario y Tienda Web (UVM Shop)

Aplicación SPA desarrollada con **React 19**, **React Router (`react-router-dom`)**, **Vite 8**, **Redux Toolkit** y **React-Bootstrap / Tailwind CSS 4**, integrada detrás de **Nginx** y conectada al API REST de `backend-4.1`.

---

## 1. Informe Técnico de Protección de Rutas, Vistas, Hooks y Componentes (Versión 4.1)

En esta versión se implementó enrutamiento real por URL con **React Router** y control de acceso multicapa en la interfaz, hooks y comunicación HTTP:

### 1.1. Protección de Rutas con React Router (`src/componentes/RutaProtegida.jsx` y `src/App.jsx`)
El sistema expone rutas reales compatibles con recarga directa en Nginx (`try_files $uri $uri/ /index.html;`):
- **Rutas públicas**: `/` (`InicioView`), `/tienda` (`TiendaView`), `/categorias` (`CategoriasView`), `/nosotros` (`NosotrosView`), `/faq` (`FaqView`), `/contacto` (`ContactoView`).
- **Rutas protegidas mediante `<RutaProtegida>`**:
  - `/favoritos` (`<RutaProtegida requiereAuth>`): exige usuario autenticado; si un visitante entra por URL directa, redirige con `<Navigate />` a `/tienda`, abre automáticamente el modal de inicio de sesión y recuerda la ruta destino para volver a ella tras iniciar sesión.
  - `/usuarios` (`<RutaProtegida requiereAdmin>`): exige `rolUsuario === "admin"`; si un usuario autenticado sin rol administrador intenta ingresar por URL, es redirigido a `/acceso-denegado` (`403 — Acceso Restringido`).
  - `/tiny-editor` y `/admin-manager` (`<RutaProtegida requiereAdmin>`): **Admin Manager — Tiny Editor**, panel WYSIWYG con TinyMCE autoalojado para redactar, publicar, ocultar o eliminar bloques dinámicos de *Inicio*, *Sobre Nosotros* y *Avisos en Tienda*, sanitizados en cliente con `DOMPurify` y en servidor contra XSS.
- **Soporte de recarga (`F5`)**: mientras `obtenerPerfilThunk` verifica el JWT contra `/api/auth/me`, `RutaProtegida` espera con estado de carga sin expulsar prematuramente al usuario.
- **Comodín `*`**: cualquier ruta inexistente redirige con `<Navigate to="/" replace />`.

### 1.2. Validación de Rol contra el Servidor (`src/store/slices/authSlice.js` y `src/servicios/api.js`)
- El interceptor de Axios en `src/servicios/api.js` inyecta el encabezado `Authorization: Bearer <token>` en cada solicitud hacia `/api`.
- El rol del usuario (`rolUsuario`) **nunca se almacena ni se confía desde un campo editable en `localStorage`**. Al iniciar o recargar la página, `obtenerPerfilThunk` consulta `GET /api/auth/me` en el backend; si el token es inválido, expiró o pertenece a un usuario eliminado (`401`), el cliente borra el token local y restablece el estado de autenticación.

### 1.3. Protección en Custom Hooks, Modales y Componente `ProtegerAcceso`
- **Componente `ProtegerAcceso.jsx`**: envoltorio reutilizable que valida `requiereAuth`, `requiereAdmin` y `propietarioId` antes de renderizar sus hijos (`children`).
- **Validación preventiva en Custom Hooks**:
  - `useCategorias.js`: exige rol `admin` antes de despachar creación, edición o eliminación de categorías.
  - `useProductos.js`: exige sesión activa para crear y comprueba propiedad (`producto.vendedor`) o rol `admin` antes de actualizar o eliminar productos.
  - `useFavoritos.js`: bloquea peticiones a `/api/favoritos` si no existe usuario autenticado.
  - `useContenidos.js`: exige rol `admin` antes de crear, guardar o eliminar bloques de Tiny Editor.
  - `useUI.js`: sincroniza rutas con React Router e impide acceder a `usuarios` o `tinyEditor` sin rol `admin`.
- **Editor WYSIWYG autoprotegido (`TinyEditorAdmin.jsx` + `setupTinymce.js`)**: carga TinyMCE y su hoja de estilos Oxide (`skin.min.css`) localmente sin requerir API key externa, renderizando solo si `rolUsuario === "admin"`, acompañado de `BloqueContenidoDinamico.jsx` con sanitización `DOMPurify`.
- **Modales autoprotegidos**: `FormularioCategoria.jsx`, `FormularioProducto.jsx`, `ModalUsuarios.jsx`, `ModalEditarUsuario.jsx`, `ModalPerfilUsuario.jsx` y `ModalFavoritos.jsx` validan permisos antes de ejecutar `useEffect` o montar el formulario.
- **Vistas y navegación**: `UsuariosView.jsx`, `AdminManagerView.jsx`, `FavoritosView.jsx`, `CategoriasView.jsx`, `ListaProductos.jsx`, `SidebarApp.jsx` y `NavbarApp.jsx` adaptan su interfaz según sesión, rol y autoría.

---

## 2. Estructura Funcional del Frontend

### Las 9 secciones / rutas del sistema
1. **`/` — Inicio (`InicioView.jsx`)**: *Landing page* con accesos rápidos y bloque editorial dinámico.
2. **`/tienda` — Tienda y Productos (`TiendaView.jsx`)**: avisos dinámicos, listado paginado con filtros, búsqueda y vista intercambiable entre tarjetas y tabla CRUD.
3. **`/categorias` — Categorías (`CategoriasView.jsx`)**: consulta pública y CRUD administrativo de categorías.
4. **`/favoritos` — Mis Favoritos (`FavoritosView.jsx`)**: ruta protegida para gestionar la lista de deseos personal.
5. **`/nosotros` — Sobre Nosotros (`NosotrosView.jsx`)**: información institucional y bloque dinámico editable.
6. **`/faq` — Preguntas Frecuentes (`FaqView.jsx`)**: acordeón de ayuda al usuario.
7. **`/contacto` — Contacto y Soporte (`ContactoView.jsx`)**: formulario de contacto gestionado con `useForm`.
8. **`/usuarios` — Usuarios Admin (`UsuariosView.jsx`)**: panel exclusivo de administración para consulta, edición y eliminación de cuentas.
9. **`/tiny-editor` — Admin Manager / Tiny Editor (`AdminManagerView.jsx`)**: gestor WYSIWYG exclusivo para administradores que permite editar y publicar contenidos dinámicos de Inicio, Sobre Nosotros y Avisos con vista previa segura en vivo (`DOMPurify`).

### Custom Hooks (`src/hooks/`)
- `useAuth`: inicio de sesión, registro, cierre de sesión y lectura de perfil/rol.
- `useProductos`: paginación, búsqueda, filtrado por categoría y CRUD protegido de productos.
- `useFavoritos`: alta, consulta y baja protegida de productos favoritos.
- `useCategorias`: listado y CRUD administrativo de categorías.
- `useContenidos`: carga pública y CRUD administrativo de bloques editoriales para Tiny Editor.
- `useUI`: sincronización de rutas React Router (`useNavigate`/`useLocation`) y control de modales.
- `useForm`: control reutilizable de estado y reinicio de formularios.

---

## 3. Compilación y Ejecución

### Modo producción detrás de Nginx (Flujo integrado 4.1)
```bash
npm install
npm run build
```
El directorio compilado `dist/` es servido automáticamente por `nginx-` en `http://localhost:8080` (y `http://localhost`), redirigiendo `/api/*` al puerto `5000` del backend. También puedes iniciar todo el entorno desde la carpeta raíz ejecutando `iniciar-todo.bat`.

### Modo desarrollo con Vite
```bash
npm install
npm run dev
```
Disponible en `http://localhost:5173/` (con *proxy* configurado en `vite.config.js` hacia `http://127.0.0.1:5000`).
