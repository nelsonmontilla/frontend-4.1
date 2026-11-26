// src/componentes/ProtegerAcceso.jsx
import React from "react";
import { useAuth } from "../hooks";

/**
 * Componente envoltorio reutilizable para proteger fragmentos de UI,
 * modales o vistas según sesión activa, rol o autoría del recurso.
 */
const ProtegerAcceso = ({
  requiereAuth = false,
  requiereAdmin = false,
  propietarioId = null,
  fallback = null,
  children,
}) => {
  const { usuarioAutenticado, rolUsuario } = useAuth();

  if (requiereAdmin) {
    if (!usuarioAutenticado || rolUsuario !== "admin") {
      return fallback;
    }
    return <>{children}</>;
  }

  if (propietarioId !== null) {
    const esAdmin = rolUsuario === "admin";
    const esPropietario =
      usuarioAutenticado &&
      String(usuarioAutenticado._id) === String(propietarioId);
    if (!esAdmin && !esPropietario) {
      return fallback;
    }
    return <>{children}</>;
  }

  if (requiereAuth && !usuarioAutenticado) {
    return fallback;
  }

  return <>{children}</>;
};

export default ProtegerAcceso;
