import { supabaseRequest } from "../supabaseClient";
import type { Medico } from "./registrarMedicoService";

export interface FiltrosMedicos {
  searchValue?: string;
  estado?: "activo" | "inactivo" | "todos";
  sortBy?: "nombres" | "apellidos" | "cedula_medico";
  sortOrder?: "asc" | "desc";
  limit?: number;
  offset?: number;
}

export const medicoService = {
  // Obtener médicos con filtros y paginación
  async getMedicos(
    filtros: FiltrosMedicos = {},
  ): Promise<{ data: Medico[]; total: number }> {
    try {
      const {
        searchValue,
        estado = "todos",
        sortBy = "nombres",
        sortOrder = "asc",
        limit = 100,
        offset = 0,
      } = filtros;

      let url = `medico?select=cedula_medico,nombres,apellidos,telefono,especialidad,estado_medico`;

      const conditions = [];

      // Filtro por estado
      if (estado !== "todos") {
        conditions.push(`estado_medico=eq.${estado}`);
      }

      // Filtro por búsqueda (nombre, apellido o cédula)
      if (searchValue && searchValue.trim() !== "") {
        const cleanValue = searchValue.trim();
        // Buscar por nombres, apellidos o cédula usando OR
        conditions.push(
          `or=(nombres.ilike.%${cleanValue}%,apellidos.ilike.%${cleanValue}%,cedula_medico.ilike.%${cleanValue}%)`,
        );
      }

      if (conditions.length > 0) {
        url += `&${conditions.join("&")}`;
      }

      url += `&order=${sortBy}.${sortOrder}`;
      url += `&limit=${limit}&offset=${offset}`;

      const data = await supabaseRequest(url);

      // Obtener total de registros
      let totalUrl = "medico?select=count";
      if (conditions.length > 0) {
        totalUrl += `&${conditions.join("&")}`;
      }

      const countResponse = await supabaseRequest(totalUrl);
      const total = (countResponse[0] as any)?.count || data.length;

      return { data, total };
    } catch (error) {
      console.error("Error obteniendo médicos:", error);
      return { data: [], total: 0 };
    }
  },

  // Obtener un médico por cédula (re-exportamos la función)
  async getMedicoPorCedula(cedula: string): Promise<Medico | null> {
    try {
      const data = await supabaseRequest(
        `medico?select=cedula_medico,nombres,apellidos,telefono,especialidad,estado_medico&cedula_medico=eq.${encodeURIComponent(cedula)}`,
      );
      return data.length > 0 ? data[0] : null;
    } catch (error) {
      console.error("Error obteniendo médico:", error);
      return null;
    }
  },
};
