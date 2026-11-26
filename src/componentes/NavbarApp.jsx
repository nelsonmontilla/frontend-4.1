// src/componentes/NavbarApp.jsx
import React from "react";
import { Navbar, Container, Nav, Button, ButtonGroup, Badge } from "react-bootstrap";
import { Link, NavLink } from "react-router-dom";

function NavbarApp({
  usuarioAutenticado,
  cerrarSesion,
  abrirModalLogin,
  abrirModalRegistro,
}) {
  return (
    <Navbar bg="dark" variant="dark" expand="lg" className="shadow-sm sticky-top">
      <Container fluid className="px-4">
        <Navbar.Brand
          as={Link}
          to="/"
          className="text-white fw-bold d-flex align-items-center gap-2 text-decoration-none"
        >
          <span style={{ fontSize: "1.4rem" }}>🛒</span>
          <span>UVM Shop</span>
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="navbar-nav-responsive" />

        <Navbar.Collapse id="navbar-nav-responsive">
          {/* Navegación móvil con rutas reales de React Router */}
          <Nav className="me-auto d-md-none py-2 border-top border-secondary mt-2">
            <Nav.Link as={NavLink} to="/" end>
              🏠 Inicio
            </Nav.Link>
            <Nav.Link as={NavLink} to="/tienda">
              🛒 Tienda y Productos
            </Nav.Link>
            <Nav.Link as={NavLink} to="/categorias">
              🏷️ Categorías
            </Nav.Link>
            {usuarioAutenticado && (
              <Nav.Link as={NavLink} to="/favoritos">
                ⭐ Mis Favoritos
              </Nav.Link>
            )}
            <Nav.Link as={NavLink} to="/nosotros">
              ℹ️ Sobre Nosotros
            </Nav.Link>
            <Nav.Link as={NavLink} to="/faq">
              ❓ Preguntas Frecuentes
            </Nav.Link>
            <Nav.Link as={NavLink} to="/contacto">
              📩 Contacto y Soporte
            </Nav.Link>
            {usuarioAutenticado?.rol === "admin" && (
              <>
                <Nav.Link as={NavLink} to="/usuarios">
                  👥 Usuarios (Admin)
                </Nav.Link>
                <Nav.Link as={NavLink} to="/tiny-editor">
                  📝 Admin Manager (Tiny Editor)
                </Nav.Link>
              </>
            )}
          </Nav>

          <div className="ms-auto d-flex align-items-center gap-3">
            {usuarioAutenticado ? (
              <div className="d-flex align-items-center gap-3">
                <span className="text-white-50 small d-none d-sm-inline">
                  Hola, <strong className="text-white">{usuarioAutenticado.nombreUsuario || usuarioAutenticado.nombreCompleto}</strong>
                  {usuarioAutenticado.rol === "admin" && (
                    <Badge bg="danger" className="ms-2">Admin</Badge>
                  )}
                </span>
                <Button
                  variant="outline-light"
                  size="sm"
                  onClick={cerrarSesion}
                >
                  Cerrar sesión
                </Button>
              </div>
            ) : (
              <ButtonGroup size="sm">
                <Button variant="primary" onClick={abrirModalLogin} className="px-3">
                  Iniciar sesión
                </Button>
                <Button variant="outline-light" onClick={abrirModalRegistro} className="px-3">
                  Registrarse
                </Button>
              </ButtonGroup>
            )}
          </div>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default NavbarApp;
