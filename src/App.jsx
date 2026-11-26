// src/App.jsx
import React, { useEffect, useState } from "react";
import { Routes, Route, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Container, Card, Button } from "react-bootstrap";
import { useAuth, useUI } from "./hooks";
import { AuthProvider } from "./context/AuthContext";
import NavbarApp from "./componentes/NavbarApp";
import SidebarApp from "./componentes/SidebarApp";
import ModalLogin from "./componentes/ModalLogin";
import ModalRegistro from "./componentes/ModalRegistro";
import RutaProtegida from "./componentes/RutaProtegida";

// Vistas del sistema (8 secciones)
import InicioView from "./views/InicioView";
import TiendaView from "./views/TiendaView";
import CategoriasView from "./views/CategoriasView";
import FavoritosView from "./views/FavoritosView";
import NosotrosView from "./views/NosotrosView";
import FaqView from "./views/FaqView";
import ContactoView from "./views/ContactoView";
import UsuariosView from "./views/UsuariosView";
import AdminManagerView from "./views/AdminManagerView";

function AccesoDenegadoView({ cambiarVista }) {
  return (
    <Container className="py-5 text-center">
      <Card className="shadow-sm border-0 rounded-4 p-5 mx-auto" style={{ maxWidth: "540px" }}>
        <Card.Body>
          <h3 className="fw-bold mb-3">403 — Acceso Restringido</h3>
          <p className="text-muted mb-4">
            No cuentas con los permisos de Administrador necesarios para acceder a esta ruta.
          </p>
          <Button variant="primary" onClick={() => cambiarVista("tienda")}>
            Volver a la Tienda
          </Button>
        </Card.Body>
      </Card>
    </Container>
  );
}

function AppContent() {
  const {
    usuarioAutenticado,
    errorLogin,
    errorRegistro,
    login,
    registrar,
    logout,
    limpiarErrores,
  } = useAuth();
  const { vistaActual, modales, cambiarVista, abrirModal, cerrarModal } = useUI();
  const location = useLocation();
  const navigate = useNavigate();
  const [rutaPendiente, setRutaPendiente] = useState(null);

  // Si RutaProtegida redirigió por falta de sesión, abrir el modal de login y recordar la ruta solicitada
  useEffect(() => {
    if (location.state?.abrirLogin && !usuarioAutenticado) {
      if (location.state.desde) {
        setRutaPendiente(location.state.desde);
      }
      abrirModal("login");
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location, usuarioAutenticado]);

  const manejarSubmitLogin = async (email, contraseña) => {
    const mensajeError = await login(email, contraseña);
    if (!mensajeError) {
      cerrarModal("login");
      limpiarErrores();
      if (rutaPendiente) {
        const destino = rutaPendiente;
        setRutaPendiente(null);
        navigate(destino, { replace: true });
      }
    }
  };

  const manejarSubmitRegistro = async (datos) => {
    const mensajeError = await registrar(datos);
    if (!mensajeError) {
      cerrarModal("registro");
      limpiarErrores();
    }
  };

  const manejarLogout = () => {
    logout();
    if (
      location.pathname === "/usuarios" ||
      location.pathname === "/favoritos" ||
      location.pathname === "/tiny-editor" ||
      location.pathname === "/admin-manager"
    ) {
      navigate("/", { replace: true });
    }
  };

  return (
    <>
      <NavbarApp
        usuarioAutenticado={usuarioAutenticado}
        cerrarSesion={manejarLogout}
        abrirModalLogin={() => abrirModal("login")}
        abrirModalRegistro={() => abrirModal("registro")}
        cambiarVista={cambiarVista}
        vistaActual={vistaActual}
      />

      <div className="d-flex" style={{ minHeight: "calc(100vh - 72px)" }}>
        <SidebarApp vistaActual={vistaActual} cambiarVista={cambiarVista} />
        <main className="flex-grow-1 overflow-auto" style={{ background: "#f8fafc" }}>
          <Routes>
            {/* Rutas públicas */}
            <Route path="/" element={<InicioView cambiarVista={cambiarVista} />} />
            <Route path="/tienda" element={<TiendaView cambiarVista={cambiarVista} />} />
            <Route path="/categorias" element={<CategoriasView cambiarVista={cambiarVista} />} />
            <Route path="/nosotros" element={<NosotrosView cambiarVista={cambiarVista} />} />
            <Route path="/faq" element={<FaqView cambiarVista={cambiarVista} />} />
            <Route path="/contacto" element={<ContactoView cambiarVista={cambiarVista} />} />
            <Route
              path="/acceso-denegado"
              element={<AccesoDenegadoView cambiarVista={cambiarVista} />}
            />

            {/* Ruta protegida: requiere sesión autenticada */}
            <Route
              path="/favoritos"
              element={
                <RutaProtegida requiereAuth>
                  <FavoritosView cambiarVista={cambiarVista} />
                </RutaProtegida>
              }
            />

            {/* Ruta protegida por rol: exclusivo para Administradores */}
            <Route
              path="/usuarios"
              element={
                <RutaProtegida requiereAdmin>
                  <UsuariosView cambiarVista={cambiarVista} />
                </RutaProtegida>
              }
            />

            {/* Admin Manager — Tiny Editor (exclusivo para Administradores) */}
            <Route
              path="/tiny-editor"
              element={
                <RutaProtegida requiereAdmin>
                  <AdminManagerView cambiarVista={cambiarVista} />
                </RutaProtegida>
              }
            />
            <Route
              path="/admin-manager"
              element={<Navigate to="/tiny-editor" replace />}
            />

            {/* Comodín para rutas no existentes */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>

      <ModalLogin
        mostrar={modales.login}
        cerrarModal={() => {
          cerrarModal("login");
          limpiarErrores();
        }}
        manejarSubmitLogin={manejarSubmitLogin}
        errorLogin={errorLogin}
      />

      <ModalRegistro
        mostrar={modales.registro}
        cerrarModal={() => {
          cerrarModal("registro");
          limpiarErrores();
        }}
        manejarSubmitRegistro={manejarSubmitRegistro}
        errorRegistro={errorRegistro}
      />
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
