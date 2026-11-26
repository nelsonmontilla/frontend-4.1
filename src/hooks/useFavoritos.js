import { useSelector, useDispatch } from "react-redux";
import {
  obtenerFavoritosThunk,
  agregarFavoritoThunk,
  eliminarFavoritoThunk,
} from "../store/slices/favoritosSlice";

export const useFavoritos = () => {
  const dispatch = useDispatch();
  const { items: favoritos, cargando, error } = useSelector(
    (state) => state.favoritos
  );
  const { usuarioAutenticado } = useSelector((state) => state.auth);

  const cargarFavoritos = () => {
    if (!usuarioAutenticado) return;
    dispatch(obtenerFavoritosThunk());
  };

  const agregarAFavoritos = async (productoId) => {
    if (!usuarioAutenticado) {
      throw new Error("Debes iniciar sesión para agregar productos a favoritos");
    }
    return await dispatch(agregarFavoritoThunk(productoId));
  };

  const eliminarDeFavoritos = async (productoId) => {
    if (!usuarioAutenticado) {
      throw new Error("Debes iniciar sesión para eliminar favoritos");
    }
    return await dispatch(eliminarFavoritoThunk(productoId));
  };

  return {
    favoritos,
    cargando,
    error,
    cargarFavoritos,
    agregarAFavoritos,
    eliminarDeFavoritos,
  };
};

export default useFavoritos;
