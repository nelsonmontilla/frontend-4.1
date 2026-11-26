// src/componentes/BloqueContenidoDinamico.jsx
import React, { useEffect } from "react";
import { Card, Badge, Button } from "react-bootstrap";
import { Link } from "react-router-dom";
import DOMPurify from "dompurify";
import { useContenidos } from "../hooks";
import ProtegerAcceso from "./ProtegerAcceso";

/**
 * Renderiza de forma segura (sanitizado con DOMPurify) los bloques editoriales
 * creados o editados desde el panel Admin Manager (Tiny Editor).
 */
const BloqueContenidoDinamico = ({ seccion }) => {
  const { contenidos, cargarContenidos, obtenerPorSeccion } = useContenidos();

  useEffect(() => {
    if (!contenidos || contenidos.length === 0) {
      cargarContenidos(true);
    }
  }, []);

  const bloques = obtenerPorSeccion(seccion);
  if (!bloques || bloques.length === 0) return null;

  return (
    <div className="my-4 d-flex flex-column gap-3">
      {bloques.map((bloque) => {
        const htmlSeguro = DOMPurify.sanitize(bloque.contenido || "", {
          USE_PROFILES: { html: true },
        });

        return (
          <Card
            key={bloque.slug}
            className="shadow-sm border-0 rounded-4 overflow-hidden border-start border-4 border-primary"
          >
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
                <div className="d-flex align-items-center gap-2">
                  <Badge bg="info" className="text-dark">
                    Contenido Editorial
                  </Badge>
                  <span className="fw-bold text-slate-800">{bloque.titulo}</span>
                </div>
                <ProtegerAcceso requiereAdmin>
                  <Button
                    as={Link}
                    to={`/tiny-editor?slug=${bloque.slug}`}
                    size="sm"
                    variant="outline-primary"
                  >
                    ✏️ Editar en Tiny Editor
                  </Button>
                </ProtegerAcceso>
              </div>
              <div
                className="text-slate-700 mt-2"
                dangerouslySetInnerHTML={{ __html: htmlSeguro }}
              />
            </Card.Body>
          </Card>
        );
      })}
    </div>
  );
};

export default BloqueContenidoDinamico;
