import { supabaseRequest } from "./supabaseClient";
import bcrypt from "bcryptjs";

// Interfaz para el usuario
export interface Usuario {
  id_usuario: number;
  email: string;
  nombre: string;
  apellido: string;
  permisos: string[];
}

// Interfaz para la respuesta de login
export interface LoginResponse {
  success: boolean;
  user?: Usuario;
  error?: string;
}

export const authService = {
  // Iniciar sesión - CON CIFRADO (bcrypt)
  async login(email: string, password: string): Promise<LoginResponse> {
    try {
      // 1. Buscar usuario por email
      const usuarios = await supabaseRequest(
        `usuario?email=eq.${encodeURIComponent(email)}&select=*`,
      );

      if (!usuarios || usuarios.length === 0) {
        return { success: false, error: "Usuario no encontrado" };
      }

      const usuario = usuarios[0];

      // 2. Verificar si el usuario está activo
      if (!usuario.activo) {
        return { success: false, error: "Usuario inactivo" };
      }

      // 3. Verificar contraseña con bcrypt
      const passwordValida = bcrypt.compareSync(password, usuario.password);

      if (!passwordValida) {
        return { success: false, error: "Contraseña incorrecta" };
      }

      // 4. Obtener permisos del usuario
      const permisosResponse = await supabaseRequest(
        `usuario_permiso?select=permiso(nombre)&id_usuario=eq.${usuario.id_usuario}`,
      );

      const permisos = permisosResponse.map((up: any) => up.permiso.nombre);

      // 5. Retornar usuario con permisos
      return {
        success: true,
        user: {
          id_usuario: usuario.id_usuario,
          email: usuario.email,
          nombre: usuario.nombre || "",
          apellido: usuario.apellido || "",
          permisos,
        },
      };
    } catch (error) {
      console.error("❌ Error en login:", error);
      return { success: false, error: "Error al iniciar sesión" };
    }
  },

  // Crear nuevo usuario - CON CIFRADO
  async crearUsuario(
    email: string,
    password: string,
    nombre: string,
    apellido: string,
    permisos: string[],
  ): Promise<{ success: boolean; error?: string }> {
    try {
      // Hashear contraseña con bcrypt
      const salt = bcrypt.genSaltSync(10);
      const passwordHash = bcrypt.hashSync(password, salt);

      // Crear usuario con contraseña hasheada
      const usuarioData = {
        email,
        password: passwordHash,
        nombre,
        apellido,
        activo: true,
      };

      const nuevoUsuario = await supabaseRequest("usuario", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify(usuarioData),
      });

      const idUsuario = nuevoUsuario[0]?.id_usuario;
      if (!idUsuario) {
        return { success: false, error: "Error al crear usuario" };
      }

      // Asignar permisos
      for (const permisoNombre of permisos) {
        const permisoResponse = await supabaseRequest(
          `permiso?nombre=eq.${encodeURIComponent(permisoNombre)}&select=id_permiso`,
        );

        if (permisoResponse && permisoResponse.length > 0) {
          const idPermiso = permisoResponse[0].id_permiso;
          await supabaseRequest("usuario_permiso", {
            method: "POST",
            body: JSON.stringify({
              id_usuario: idUsuario,
              id_permiso: idPermiso,
            }),
          });
        }
      }

      return { success: true };
    } catch (error) {
      console.error("Error creando usuario:", error);
      return { success: false, error: "Error al crear usuario" };
    }
  },

  // Verificar si un token es válido (para proteger rutas)
  verificarToken(): { valid: boolean; user?: Usuario } {
    const token = localStorage.getItem("auth_token");
    if (!token) {
      return { valid: false };
    }

    try {
      const payload = JSON.parse(atob(token.split(".")[1]));

      if (payload.exp && Date.now() >= payload.exp * 1000) {
        localStorage.removeItem("auth_token");
        return { valid: false };
      }

      return {
        valid: true,
        user: {
          id_usuario: payload.id_usuario,
          email: payload.email,
          nombre: payload.nombre || "",
          apellido: payload.apellido || "",
          permisos: payload.permisos || [],
        },
      };
    } catch (error) {
      localStorage.removeItem("auth_token");
      return { valid: false };
    }
  },

  // Generar token JWT
  generarToken(user: Usuario): string {
    const payload = {
      id_usuario: user.id_usuario,
      email: user.email,
      nombre: user.nombre,
      apellido: user.apellido,
      permisos: user.permisos,
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24, // 24 horas
    };

    const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
    const payloadBase64 = btoa(JSON.stringify(payload));
    const signature = btoa("firma-simple");

    return `${header}.${payloadBase64}.${signature}`;
  },

  // Cerrar sesión
  logout(): void {
    localStorage.removeItem("auth_token");
  },

  // Obtener usuario actual (desde localStorage)
  getCurrentUser(): Usuario | null {
    const token = localStorage.getItem("auth_token");
    if (!token) return null;

    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      return {
        id_usuario: payload.id_usuario,
        email: payload.email,
        nombre: payload.nombre || "",
        apellido: payload.apellido || "",
        permisos: payload.permisos || [],
      };
    } catch {
      return null;
    }
  },

  // Verificar si el usuario tiene un permiso específico
  tienePermiso(permisoNombre: string): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;
    return user.permisos.includes(permisoNombre);
  },
};
