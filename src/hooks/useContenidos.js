import { useSelector, useDispatch } from "react-redux";
import {
  obtenerContenidosThunk,
  crearContenidoThunk,
  actualizarContenidoThunk,
  eliminarContenidoThunk,
  limpiarErrorContenidos,
} from "../store/slices/contenidosSlice";

export const useContenidos = () => {
  const dispatch = useDispatch();
  const { items: contenidos, cargando, guardando, error } = useSelector(
    (state) => state.contenidos
  );
  const { usuarioAutenticado, rolUsuario } = useSelector((state) => state.auth);
  const esAdmin = Boolean(usuarioAutenticado && rolUsuario === "admin");

  const exigirAdmin = () => {
    if (!esAdmin) {
      throw new Error(
        "Acceso restringido: solo el Administrador puede usar Tiny Editor"
      );
    }
  };

  const cargarContenidos = (soloActivos = false) => {
    dispatch(obtenerContenidosThunk(soloActivos));
  };

  const crearContenido = async (datos) => {
    exigirAdmin();
    return await dispatch(crearContenidoThunk(datos));
  };

  const guardarContenido = async (slug, datos) => {
    exigirAdmin();
    return await dispatch(actualizarContenidoThunk({ slug, datos }));
  };

  const eliminarContenido = async (slug) => {
    exigirAdmin();
    return await dispatch(eliminarContenidoThunk(slug));
  };

  const obtenerPorSeccion = (seccion) =>
    contenidos.filter((c) => c.activo && c.seccion === seccion);

  const limpiarError = () => {
    dispatch(limpiarErrorContenidos());
  };

  return {
    contenidos,
    cargando,
    guardando,
    error,
    cargarContenidos,
    crearContenido,
    guardarContenido,
    eliminarContenido,
    obtenerPorSeccion,
    limpiarError,
  };
};

export default useContenidos;
