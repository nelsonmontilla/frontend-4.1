import { useSelector, useDispatch } from "react-redux";
import {
  obtenerProductosThunk,
  crearProductoThunk,
  actualizarProductoThunk,
  eliminarProductoThunk,
  setBusqueda,
  setCategoria,
  setPaginaActual,
  setProductoSeleccionado,
  limpiarProductoSeleccionado,
} from "../store/slices/productosSlice";

export const useProductos = () => {
  const dispatch = useDispatch();
  const {
    items: productos,
    productoSeleccionado,
    paginaActual,
    totalPaginas,
    busqueda,
    categoria,
    cargando,
    error,
  } = useSelector((state) => state.productos);
  const { usuarioAutenticado, rolUsuario } = useSelector((state) => state.auth);

  const puedeModificarProducto = (id) => {
    if (!usuarioAutenticado) return false;
    if (rolUsuario === "admin") return true;
    const objetivo = productos.find((p) => String(p._id) === String(id));
    if (!objetivo) return true; // Si no está en memoria, el backend validará autoría
    const vendedorId =
      typeof objetivo.vendedor === "object"
        ? objetivo.vendedor?._id
        : objetivo.vendedor;
    return String(vendedorId) === String(usuarioAutenticado._id);
  };

  const cargarProductos = (pagina = paginaActual, query = busqueda, cat = categoria) => {
    dispatch(obtenerProductosThunk({ pagina, query, categoria: cat }));
  };

  const crearProducto = async (producto) => {
    if (!usuarioAutenticado) {
      throw new Error("Debes iniciar sesión para publicar un producto");
    }
    return await dispatch(crearProductoThunk(producto));
  };

  const actualizarProducto = async (id, producto) => {
    if (!puedeModificarProducto(id)) {
      throw new Error("No tienes permisos para editar este producto");
    }
    return await dispatch(actualizarProductoThunk({ id, producto }));
  };

  const eliminarProducto = async (id) => {
    if (!puedeModificarProducto(id)) {
      throw new Error("No tienes permisos para eliminar este producto");
    }
    return await dispatch(eliminarProductoThunk(id));
  };

  const cambiarPagina = (nuevaPagina) => {
    dispatch(setPaginaActual(nuevaPagina));
  };

  const cambiarBusqueda = (nuevaBusqueda) => {
    dispatch(setBusqueda(nuevaBusqueda));
  };

  const cambiarCategoria = (nuevaCategoria) => {
    dispatch(setCategoria(nuevaCategoria));
  };

  const seleccionarProducto = (producto) => {
    dispatch(setProductoSeleccionado(producto));
  };

  const deseleccionarProducto = () => {
    dispatch(limpiarProductoSeleccionado());
  };

  return {
    productos,
    productoSeleccionado,
    paginaActual,
    totalPaginas,
    busqueda,
    categoria,
    cargando,
    error,
    cargarProductos,
    crearProducto,
    actualizarProducto,
    eliminarProducto,
    cambiarPagina,
    cambiarBusqueda,
    cambiarCategoria,
    seleccionarProducto,
    deseleccionarProducto,
  };
};

export default useProductos;
