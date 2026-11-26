// src/views/AdminManagerView.jsx
import React, { useEffect, useState } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Form,
  Button,
  Badge,
  Alert,
  ListGroup,
} from "react-bootstrap";
import { useSearchParams } from "react-router-dom";
import DOMPurify from "dompurify";
import { useAuth, useContenidos } from "../hooks";
import TinyEditorAdmin from "../componentes/TinyEditorAdmin";

const ESTADO_NUEVO = {
  slug: "",
  titulo: "",
  seccion: "inicio",
  contenido: "<p>Escribe aquí el contenido enriquecido...</p>",
  activo: true,
};

function AdminManagerView({ cambiarVista }) {
  const { rolUsuario } = useAuth();
  const {
    contenidos,
    cargando,
    guardando,
    error,
    cargarContenidos,
    crearContenido,
    guardarContenido,
    eliminarContenido,
    limpiarError,
  } = useContenidos();

  const [searchParams, setSearchParams] = useSearchParams();
  const [modoCreacion, setModoCreacion] = useState(false);
  const [slugSeleccionado, setSlugSeleccionado] = useState(null);
  const [formulario, setFormulario] = useState(ESTADO_NUEVO);
  const [mensajeExito, setMensajeExito] = useState(null);

  useEffect(() => {
    document.title = "Admin Manager — Tiny Editor | UVM Shop";
    if (rolUsuario === "admin") {
      cargarContenidos(false);
    }
  }, [rolUsuario]);

  useEffect(() => {
    if (!contenidos || contenidos.length === 0 || modoCreacion) return;

    const slugUrl = searchParams.get("slug");
    const objetivo =
      (slugUrl && contenidos.find((c) => c.slug === slugUrl)) ||
      (slugSeleccionado && contenidos.find((c) => c.slug === slugSeleccionado)) ||
      contenidos[0];

    if (objetivo && objetivo.slug !== slugSeleccionado) {
      seleccionarBloque(objetivo);
    }
  }, [contenidos, searchParams]);

  const seleccionarBloque = (bloque) => {
    setModoCreacion(false);
    setMensajeExito(null);
    limpiarError();
    setSlugSeleccionado(bloque.slug);
    setFormulario({
      slug: bloque.slug,
      titulo: bloque.titulo || "",
      seccion: bloque.seccion || "general",
      contenido: bloque.contenido || "",
      activo: Boolean(bloque.activo),
    });
  };

  const iniciarNuevoBloque = () => {
    setModoCreacion(true);
    setSlugSeleccionado(null);
    setMensajeExito(null);
    limpiarError();
    setSearchParams({});
    setFormulario(ESTADO_NUEVO);
  };

  const manejarGuardar = async (e) => {
    e.preventDefault();
    setMensajeExito(null);

    if (modoCreacion) {
      const res = await crearContenido(formulario);
      if (!res.error) {
        setModoCreacion(false);
        setSlugSeleccionado(res.payload.slug);
        setMensajeExito("Nuevo bloque editorial creado y publicado correctamente.");
      }
    } else if (slugSeleccionado) {
      const res = await guardarContenido(slugSeleccionado, formulario);
      if (!res.error) {
        setMensajeExito("Cambios guardados en MongoDB y actualizados en el sitio.");
      }
    }
  };

  const manejarEliminar = async (slug, titulo) => {
    if (!window.confirm(`¿Seguro que deseas eliminar el bloque "${titulo}"?`)) {
      return;
    }
    const res = await eliminarContenido(slug);
    if (!res.error) {
      setSlugSeleccionado(null);
      setMensajeExito("Bloque eliminado correctamente.");
    }
  };

  if (rolUsuario !== "admin") {
    return (
      <Container className="py-5 text-center">
        <Card className="shadow-sm border-0 rounded-4 p-5 mx-auto" style={{ maxWidth: 520 }}>
          <Card.Body>
            <h3 className="fw-bold mb-3">Acceso Restringido</h3>
            <p className="text-muted mb-4">
              El módulo Admin Manager (Tiny Editor) es exclusivo para Administradores.
            </p>
            <Button variant="primary" onClick={() => cambiarVista("tienda")}>
              Volver a la Tienda
            </Button>
          </Card.Body>
        </Card>
      </Container>
    );
  }

  const vistaPreviaSegura = DOMPurify.sanitize(formulario.contenido || "", {
    USE_PROFILES: { html: true },
  });

  return (
    <Container className="py-5">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h2 className="fw-bold text-slate-800 mb-1">
            📝 Admin Manager — Tiny Editor
          </h2>
          <p className="text-muted mb-0">
            Gestor WYSIWYG de contenidos dinámicos del sitio (Inicio, Sobre Nosotros y Avisos) con sanitización anti-XSS.
          </p>
        </div>
        <div className="d-flex gap-2">
          <Button variant="success" onClick={iniciarNuevoBloque}>
            ➕ Nuevo Bloque Editorial
          </Button>
          <Button variant="outline-primary" onClick={() => cargarContenidos(false)}>
            🔄 Recargar
          </Button>
        </div>
      </div>

      {mensajeExito && (
        <Alert variant="success" dismissible onClose={() => setMensajeExito(null)}>
          {mensajeExito}
        </Alert>
      )}
      {error && (
        <Alert variant="danger" dismissible onClose={limpiarError}>
          {error}
        </Alert>
      )}

      <Row className="g-4">
        {/* Lista lateral de bloques editoriales */}
        <Col lg={4}>
          <Card className="shadow-sm border-0 rounded-4 overflow-hidden">
            <Card.Header className="bg-dark text-white fw-semibold py-3">
              Bloques Dinámicos ({contenidos?.length || 0})
            </Card.Header>
            <ListGroup variant="flush">
              {cargando ? (
                <ListGroup.Item className="py-4 text-center text-muted">
                  Cargando bloques desde MongoDB...
                </ListGroup.Item>
              ) : contenidos && contenidos.length > 0 ? (
                contenidos.map((item) => {
                  const seleccionado = !modoCreacion && item.slug === slugSeleccionado;
                  return (
                    <ListGroup.Item
                      key={item.slug}
                      action
                      active={seleccionado}
                      onClick={() => seleccionarBloque(item)}
                      className="py-3"
                    >
                      <div className="d-flex justify-content-between align-items-start gap-2">
                        <div>
                          <div className="fw-bold">{item.titulo}</div>
                          <small className={seleccionado ? "text-white-50" : "text-muted"}>
                            slug: <code>{item.slug}</code>
                          </small>
                        </div>
                        <div className="d-flex flex-column align-items-end gap-1">
                          <Badge bg={seleccionado ? "light" : "primary"} text={seleccionado ? "dark" : "white"}>
                            {item.seccion}
                          </Badge>
                          <Badge bg={item.activo ? "success" : "secondary"}>
                            {item.activo ? "Visible" : "Oculto"}
                          </Badge>
                        </div>
                      </div>
                    </ListGroup.Item>
                  );
                })
              ) : (
                <ListGroup.Item className="py-4 text-center text-muted">
                  No hay bloques registrados.
                </ListGroup.Item>
              )}
            </ListGroup>
          </Card>
        </Col>

        {/* Área principal de Tiny Editor + Vista Previa */}
        <Col lg={8}>
          <Card className="shadow-sm border-0 rounded-4 p-4 mb-4">
            <Form onSubmit={manejarGuardar}>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="fw-bold mb-0">
                  {modoCreacion
                    ? "Crear Nuevo Bloque Editorial"
                    : `Editando: ${formulario.titulo}`}
                </h5>
                {!modoCreacion && slugSeleccionado && (
                  <Button
                    size="sm"
                    variant="outline-danger"
                    type="button"
                    onClick={() => manejarEliminar(slugSeleccionado, formulario.titulo)}
                  >
                    🗑️ Eliminar Bloque
                  </Button>
                )}
              </div>

              <Row className="g-3 mb-3">
                <Col md={6}>
                  <Form.Group controlId="editorTitulo">
                    <Form.Label className="fw-semibold">Título del Bloque</Form.Label>
                    <Form.Control
                      type="text"
                      value={formulario.titulo}
                      onChange={(e) =>
                        setFormulario({ ...formulario, titulo: e.target.value })
                      }
                      placeholder="Ej: Comunicado de Temporada"
                      required
                    />
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group controlId="editorSeccion">
                    <Form.Label className="fw-semibold">Sección Destino</Form.Label>
                    <Form.Select
                      value={formulario.seccion}
                      onChange={(e) =>
                        setFormulario({ ...formulario, seccion: e.target.value })
                      }
                    >
                      <option value="inicio">Inicio (Landing)</option>
                      <option value="nosotros">Sobre Nosotros</option>
                      <option value="avisos">Avisos en Tienda</option>
                      <option value="general">General</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group controlId="editorSlug">
                    <Form.Label className="fw-semibold">Identificador (slug)</Form.Label>
                    <Form.Control
                      type="text"
                      value={formulario.slug}
                      disabled={!modoCreacion}
                      onChange={(e) =>
                        setFormulario({ ...formulario, slug: e.target.value })
                      }
                      placeholder="auto-generado"
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Form.Check
                type="switch"
                id="editorActivo"
                label="Publicar y mostrar este bloque públicamente en la sección seleccionada"
                checked={formulario.activo}
                onChange={(e) =>
                  setFormulario({ ...formulario, activo: e.target.checked })
                }
                className="mb-3 fw-medium"
              />

              <Form.Group className="mb-3">
                <Form.Label className="fw-semibold">
                  Contenido Enriquecido (Tiny Editor WYSIWYG)
                </Form.Label>
                <TinyEditorAdmin
                  valor={formulario.contenido}
                  onChange={(html) => setFormulario({ ...formulario, contenido: html })}
                />
              </Form.Group>

              <div className="d-flex justify-content-end gap-2 mt-3">
                <Button
                  type="submit"
                  variant="primary"
                  className="px-4"
                  disabled={guardando}
                >
                  {guardando
                    ? "Guardando..."
                    : modoCreacion
                    ? "➕ Crear y Publicar"
                    : "💾 Guardar Cambios"}
                </Button>
              </div>
            </Form>
          </Card>

          {/* Vista previa sanitizada en tiempo real */}
          <Card className="shadow-sm border-0 rounded-4 p-4 bg-white">
            <div className="d-flex justify-content-between align-items-center mb-2 border-bottom pb-2">
              <span className="fw-bold text-slate-700">
                Vista Previa Segura (Sanitizada con DOMPurify)
              </span>
              <Badge bg="secondary">Sección: {formulario.seccion}</Badge>
            </div>
            <div
              className="mt-2"
              dangerouslySetInnerHTML={{ __html: vistaPreviaSegura }}
            />
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

export default AdminManagerView;
