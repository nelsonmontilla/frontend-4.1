import { useSelector, useDispatch } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import {
  cambiarVista as cambiarVistaAction,
  abrirModal as abrirModalAction,
  cerrarModal as cerrarModalAction,
  cerrarTodosLosModales as cerrarTodosAction,
} from "../store/slices/uiSlice";

export const RUTA_POR_VISTA = {
  inicio: "/",
  tienda: "/tienda",
  categorias: "/categorias",
  favoritos: "/favoritos",
  nosotros: "/nosotros",
  faq: "/faq",
  contacto: "/contacto",
  usuarios: "/usuarios",
  tinyEditor: "/tiny-editor",
};

const VISTA_POR_RUTA = Object.entries(RUTA_POR_VISTA).reduce(
  (acc, [vista, ruta]) => {
    acc[ruta] = vista;
    return acc;
  },
  {}
);

export const useUI = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { modales } = useSelector((state) => state.ui);
  const { usuarioAutenticado, rolUsuario } = useSelector((state) => state.auth);

  const vistaActual = VISTA_POR_RUTA[location.pathname] || "inicio";

  const cambiarVista = (vista) => {
    if (
      (vista === "usuarios" || vista === "tinyEditor") &&
      (!usuarioAutenticado || rolUsuario !== "admin")
    ) {
      if (!usuarioAutenticado) {
        dispatch(abrirModalAction("login"));
      } else {
        navigate("/acceso-denegado");
      }
      return;
    }

    const rutaDestino = RUTA_POR_VISTA[vista] || "/";
    dispatch(cambiarVistaAction(vista));
    navigate(rutaDestino);
  };

  const abrirModal = (nombreModal) => {
    dispatch(abrirModalAction(nombreModal));
  };

  const cerrarModal = (nombreModal) => {
    dispatch(cerrarModalAction(nombreModal));
  };

  const cerrarTodosLosModales = () => {
    dispatch(cerrarTodosAction());
  };

  return {
    vistaActual,
    modales,
    cambiarVista,
    abrirModal,
    cerrarModal,
    cerrarTodosLosModales,
  };
};

export default useUI;
