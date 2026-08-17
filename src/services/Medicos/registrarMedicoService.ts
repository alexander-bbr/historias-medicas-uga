import { supabaseRequest } from "../supabaseClient";

export interface Medico {
  cedula_medico: string;
  nombres: string;
  apellidos: string;
  telefono: string;
  especialidad: string;
  estado_medico: "activo" | "inactivo";
}

// Obtener todos los médicos
export const obtenerMedicos = async (): Promise<Medico[]> => {
  try {
    const data = await supabaseRequest(
      "medico?select=cedula_medico,nombres,apellidos,telefono,especialidad,estado_medico&order=nombres.asc",
    );
    return data;
  } catch (error) {
    console.error("Error obteniendo médicos:", error);
    return [];
  }
};

// Obtener un médico por cédula
export const obtenerMedicoPorCedula = async (
  cedula: string,
): Promise<Medico | null> => {
  try {
    const data = await supabaseRequest(
      `medico?select=cedula_medico,nombres,apellidos,telefono,especialidad,estado_medico&cedula_medico=eq.${encodeURIComponent(cedula)}`,
    );
    return data.length > 0 ? data[0] : null;
  } catch (error) {
    console.error("Error obteniendo médico:", error);
    return null;
  }
};

// Verificar si un médico ya existe por cédula
export const verificarMedicoExistente = async (
  cedula: string,
): Promise<boolean> => {
  try {
    const data = await supabaseRequest(
      `medico?select=cedula_medico&cedula_medico=eq.${encodeURIComponent(cedula)}`,
    );
    return data.length > 0;
  } catch (error) {
    console.error("Error verificando médico:", error);
    return false;
  }
};

// Crear un nuevo médico
export const crearMedico = async (
  medico: Omit<Medico, "estado_medico"> & {
    estado_medico: "activo" | "inactivo";
  },
): Promise<Medico> => {
  try {
    const data = await supabaseRequest("medico", {
      method: "POST",
      headers: {
        Prefer: "return=representation",
      },
      body: JSON.stringify({
        ...medico,
        estado_medico: medico.estado_medico || "activo",
      }),
    });
    return data[0];
  } catch (error) {
    console.error("Error creando médico:", error);
    throw error;
  }
};

// Actualizar un médico existente
export const actualizarMedico = async (
  cedula: string,
  datos: Partial<Omit<Medico, "cedula_medico">>,
): Promise<Medico> => {
  try {
    const data = await supabaseRequest(
      `medico?cedula_medico=eq.${encodeURIComponent(cedula)}`,
      {
        method: "PATCH",
        headers: {
          Prefer: "return=representation",
        },
        body: JSON.stringify(datos),
      },
    );
    return data[0];
  } catch (error) {
    console.error("Error actualizando médico:", error);
    throw error;
  }
};

// Cambiar estado de un médico (activar/inactivar)
export const cambiarEstadoMedico = async (
  cedula: string,
  estado: "activo" | "inactivo",
): Promise<Medico> => {
  try {
    const data = await supabaseRequest(
      `medico?cedula_medico=eq.${encodeURIComponent(cedula)}`,
      {
        method: "PATCH",
        headers: {
          Prefer: "return=representation",
        },
        body: JSON.stringify({ estado_medico: estado }),
      },
    );
    return data[0];
  } catch (error) {
    console.error("Error cambiando estado del médico:", error);
    throw error;
  }
};
