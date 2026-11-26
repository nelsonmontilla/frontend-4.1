// src/componentes/RutaProtegida.jsx
import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Container, Spinner } from "react-bootstrap";
import { useAuth } from "../hooks";

/**
 * Guard de React Router para proteger rutas URL según autenticación y rol.
 * Espera a que finalice la validación del token contra /api/auth/me antes de decidir.
 */
const RutaProtegida = ({
  requiereAuth = true,
  requiereAdmin = false,
  redireccionSinSesion = "/tienda",
  redireccionSinPermiso = "/acceso-denegado",
  children,
}) => {
  const { usuarioAutenticado, rolUsuario, token, cargando } = useAuth();
  const location = useLocation();

  // Mientras existe un token pendiente de validar con /api/auth/me, esperar sin redirigir prematuramente
  if (cargando || (token && !usuarioAutenticado)) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" variant="primary" role="status" />
        <p className="text-muted mt-3 mb-0">Verificando credenciales y permisos...</p>
      </Container>
    );
  }

  if ((requiereAuth || requiereAdmin) && !usuarioAutenticado) {
    return (
      <Navigate
        to={redireccionSinSesion}
        state={{ desde: location.pathname, abrirLogin: true }}
        replace
      />
    );
  }

  if (requiereAdmin && rolUsuario !== "admin") {
    return (
      <Navigate
        to={redireccionSinPermiso}
        state={{ desde: location.pathname }}
        replace
      />
    );
  }

  return children ? <>{children}</> : <Outlet />;
};

export default RutaProtegida;
