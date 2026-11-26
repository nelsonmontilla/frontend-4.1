// src/componentes/TinyEditorAdmin.jsx
import React from "react";
import { Editor } from "@tinymce/tinymce-react";
import { useAuth } from "../hooks";

// 1. Inicializar instancia global de TinyMCE antes de cargar temas y plugins
import "./setupTinymce";
import "tinymce/models/dom/model";
import "tinymce/themes/silver";
import "tinymce/icons/default";

// 2. Hoja de estilos real de la interfaz Oxide (hace visible la barra y caja .tox-tinymce)
import "tinymce/skins/ui/oxide/skin.min.css";

// 3. Plugins del editor enriquecido
import "tinymce/plugins/advlist";
import "tinymce/plugins/autolink";
import "tinymce/plugins/lists";
import "tinymce/plugins/link";
import "tinymce/plugins/charmap";
import "tinymce/plugins/preview";
import "tinymce/plugins/searchreplace";
import "tinymce/plugins/visualblocks";
import "tinymce/plugins/code";
import "tinymce/plugins/fullscreen";
import "tinymce/plugins/table";
import "tinymce/plugins/wordcount";

import contentCss from "tinymce/skins/content/default/content.css?raw";
import contentUiCss from "tinymce/skins/ui/oxide/content.css?raw";

const TinyEditorAdmin = ({ valor, onChange, altura = 340 }) => {
  const { usuarioAutenticado, rolUsuario } = useAuth();

  // Protección a nivel de componente: solo renderiza para administradores
  if (!usuarioAutenticado || rolUsuario !== "admin") {
    return null;
  }

  return (
    <Editor
      licenseKey="gpl"
      value={valor}
      onEditorChange={(nuevoHtml) => onChange(nuevoHtml)}
      init={{
        height: altura,
        menubar: true,
        skin: false,
        content_css: false,
        content_style: [
          contentCss,
          contentUiCss,
          "body { font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; font-size: 15px; color: #1e293b; padding: 12px; }",
        ].join("\n"),
        plugins: [
          "advlist",
          "autolink",
          "lists",
          "link",
          "charmap",
          "preview",
          "searchreplace",
          "visualblocks",
          "code",
          "fullscreen",
          "table",
          "wordcount",
        ],
        toolbar:
          "undo redo | blocks | bold italic underline | " +
          "alignleft aligncenter alignright alignjustify | " +
          "bullist numlist outdent indent | link table | removeformat code preview fullscreen",
        branding: false,
        promotion: false,
      }}
    />
  );
};

export default TinyEditorAdmin;
