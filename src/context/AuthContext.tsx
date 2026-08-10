import React, { createContext, useContext, useState, useEffect } from "react";
import type { ReactNode } from "react";
import { authService } from "../services/authService";
import type { Usuario } from "../services/authService";

interface AuthContextType {
  user: Usuario | null;
  loading: boolean;
  login: (
    email: string,
    password: string,
  ) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  hasPermission: (permiso: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe ser usado dentro de un AuthProvider");
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<Usuario | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Verificar sesión al cargar
    const token = localStorage.getItem("auth_token");
    if (token) {
      const userData = authService.getCurrentUser();
      if (userData) {
        setUser(userData);
      } else {
        localStorage.removeItem("auth_token");
      }
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    const response = await authService.login(email, password);
    if (response.success && response.user) {
      // Guardar token en localStorage
      const token = authService.generarToken(response.user);
      localStorage.setItem("auth_token", token);
      setUser(response.user);
    }
    return { success: response.success, error: response.error };
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const hasPermission = (permiso: string): boolean => {
    if (!user) return false;
    return user.permisos.includes(permiso);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, logout, hasPermission }}
    >
      {children}
    </AuthContext.Provider>
  );
};
