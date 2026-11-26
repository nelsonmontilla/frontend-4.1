import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../servicios/api";

export const obtenerContenidosThunk = createAsyncThunk(
  "contenidos/obtenerTodos",
  async (soloActivos = false, { rejectWithValue }) => {
    try {
      const query = soloActivos ? "?activos=true" : "";
      const { data } = await api.get(`/contenidos${query}`);
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.mensaje || "Error al cargar los contenidos"
      );
    }
  }
);

export const crearContenidoThunk = createAsyncThunk(
  "contenidos/crear",
  async (datos, { rejectWithValue }) => {
    try {
      const { data } = await api.post("/contenidos", datos);
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.mensaje || "Error al crear el bloque de contenido"
      );
    }
  }
);

export const actualizarContenidoThunk = createAsyncThunk(
  "contenidos/actualizar",
  async ({ slug, datos }, { rejectWithValue }) => {
    try {
      const { data } = await api.put(`/contenidos/${slug}`, datos);
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.mensaje || "Error al guardar los cambios"
      );
    }
  }
);

export const eliminarContenidoThunk = createAsyncThunk(
  "contenidos/eliminar",
  async (slug, { rejectWithValue }) => {
    try {
      await api.delete(`/contenidos/${slug}`);
      return slug;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.mensaje || "Error al eliminar el contenido"
      );
    }
  }
);

const contenidosSlice = createSlice({
  name: "contenidos",
  initialState: {
    items: [],
    cargando: false,
    guardando: false,
    error: null,
  },
  reducers: {
    limpiarErrorContenidos: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(obtenerContenidosThunk.pending, (state) => {
        state.cargando = true;
        state.error = null;
      })
      .addCase(obtenerContenidosThunk.fulfilled, (state, action) => {
        state.cargando = false;
        state.items = action.payload || [];
      })
      .addCase(obtenerContenidosThunk.rejected, (state, action) => {
        state.cargando = false;
        state.error = action.payload;
      })
      .addCase(crearContenidoThunk.pending, (state) => {
        state.guardando = true;
        state.error = null;
      })
      .addCase(crearContenidoThunk.fulfilled, (state, action) => {
        state.guardando = false;
        state.items.unshift(action.payload);
      })
      .addCase(crearContenidoThunk.rejected, (state, action) => {
        state.guardando = false;
        state.error = action.payload;
      })
      .addCase(actualizarContenidoThunk.pending, (state) => {
        state.guardando = true;
        state.error = null;
      })
      .addCase(actualizarContenidoThunk.fulfilled, (state, action) => {
        state.guardando = false;
        const idx = state.items.findIndex((i) => i.slug === action.payload.slug);
        if (idx !== -1) {
          state.items[idx] = action.payload;
        } else {
          state.items.unshift(action.payload);
        }
      })
      .addCase(actualizarContenidoThunk.rejected, (state, action) => {
        state.guardando = false;
        state.error = action.payload;
      })
      .addCase(eliminarContenidoThunk.fulfilled, (state, action) => {
        state.items = state.items.filter((i) => i.slug !== action.payload);
      })
      .addCase(eliminarContenidoThunk.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { limpiarErrorContenidos } = contenidosSlice.actions;
export default contenidosSlice.reducer;
