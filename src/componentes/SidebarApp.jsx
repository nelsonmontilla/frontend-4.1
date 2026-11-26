// src/componentes/SidebarApp.jsx
import React from "react";
import { Nav } from "react-bootstrap";
import { NavLink } from "react-router-dom";
import { useAuth } from "../hooks";

function SidebarApp() {
  const { usuarioAutenticado, rolUsuario } = useAuth();

  const menuItems = [
    { to: "/", label: "Inicio", icon: "🏠", end: true },
    { to: "/tienda", label: "Tienda y Productos", icon: "🛒" },
    { to: "/categorias", label: "Categorías", icon: "🏷️" },
    ...(usuarioAutenticado
      ? [{ to: "/favoritos", label: "Mis Favoritos", icon: "⭐" }]
      : []),
    { to: "/nosotros", label: "Sobre Nosotros", icon: "ℹ️" },
    { to: "/faq", label: "Preguntas Frecuentes", icon: "❓" },
    { to: "/contacto", label: "Contacto y Soporte", icon: "📩" },
    ...(rolUsuario === "admin"
      ? [
          { to: "/usuarios", label: "Usuarios (Admin)", icon: "👥" },
          { to: "/tiny-editor", label: "Admin Manager (Tiny Editor)", icon: "📝" },
        ]
      : []),
  ];

  return (
    <aside
      className="d-none d-md-block"
      style={{
        width: "250px",
        minWidth: "250px",
        minHeight: "calc(100vh - 72px)",
        background: "#ffffff",
        borderRight: "1px solid #e2e8f0",
        padding: "1.5rem 1rem",
      }}
    >
      <div className="fw-bold text-slate-800 mb-3 px-3 text-uppercase small tracking-wider text-muted">
        Navegación
      </div>

      <Nav className="flex-column gap-1">
        {menuItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              "px-3 py-2 rounded-3 text-decoration-none d-flex align-items-center gap-2 " +
              (isActive
                ? "bg-primary text-white fw-semibold shadow-sm"
                : "text-slate-700 hover:bg-slate-100")
            }
            style={{
              transition: "all 0.15s ease-in-out",
              fontSize: "0.95rem",
            }}
          >
            <span style={{ fontSize: "1.1rem" }}>{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </Nav>
    </aside>
  );
}

export default SidebarApp;
