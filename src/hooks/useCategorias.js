import { useSelector, useDispatch } from "react-redux";
import {
  obtenerCategoriasThunk,
  crearCategoriaThunk,
  actualizarCategoriaThunk,
  eliminarCategoriaThunk,
  setCategoriaSeleccionada,
  limpiarCategoriaSeleccionada,
} from "../store/slices/categoriasSlice";

export const useCategorias = () => {
  const dispatch = useDispatch();
  const { items: categorias, categoriaSeleccionada, cargando, error } = useSelector(
    (state) => state.categorias
  );
  const { usuarioAutenticado, rolUsuario } = useSelector((state) => state.auth);
  const esAdmin = Boolean(usuarioAutenticado && rolUsuario === "admin");

  const exigirAdmin = () => {
    if (!esAdmin) {
      throw new Error("Acceso denegado: se requieren permisos de administrador");
    }
  };

  const cargarCategorias = () => {
    dispatch(obtenerCategoriasThunk());
  };

  const crearCategoria = async (datos) => {
    exigirAdmin();
    return await dispatch(crearCategoriaThunk(datos));
  };

  const actualizarCategoria = async (id, datos) => {
    exigirAdmin();
    return await dispatch(actualizarCategoriaThunk({ id, categoria: datos }));
  };

  const eliminarCategoria = async (id) => {
    exigirAdmin();
    return await dispatch(eliminarCategoriaThunk(id));
  };

  const seleccionarCategoria = (categoria) => {
    dispatch(setCategoriaSeleccionada(categoria));
  };

  const deseleccionarCategoria = () => {
    dispatch(limpiarCategoriaSeleccionada());
  };

  return {
    categorias,
    categoriaSeleccionada,
    cargando,
    error,
    cargarCategorias,
    crearCategoria,
    actualizarCategoria,
    eliminarCategoria,
    seleccionarCategoria,
    deseleccionarCategoria,
  };
};

export default useCategorias;

