// Configuración
import { Routes, Route } from "react-router-dom";
import { PrivateRoute } from "./PrivateRoute";

// Módulo - Sign In
import { SignIn } from "../modules/SignIn";

// Módulo - Rendimiento
import { Rendimiento } from "../modules/Rendimiento";

// Módulo - Facturas
import { Facturas } from "../modules/Facturas";
import { VerFacturas } from "../modules/Facturas/VerFacturas";
import { RegistrarFactura } from "../modules/Facturas/RegistrarFactura";
import { EditarFactura } from "../modules/Facturas/EditarFactura";

// Módulo - Inicio
import { Home } from "../modules/Home";

export const AppRoutes = () => {
  return (
    <Routes>
      {/* Inicio (Ruta Pública) */}
      <Route path="/" element={<Home />} />

      {/* Sign In (Ruta Pública) */}
      <Route path="/sign-in" element={<SignIn />} />

      {/* Facturas (Rutas Protegidas) */}
      <Route element={<PrivateRoute requiredPermission="facturas" />}>
        <Route path="/facturas" element={<Facturas />}>
          <Route path="ver-facturas" element={<VerFacturas />} />
          <Route path="registrar-factura" element={<RegistrarFactura />} />
          <Route path="editar-factura" element={<EditarFactura />} />
        </Route>
      </Route>

      {/* Rendimiento (Ruta Protegida) */}
      <Route element={<PrivateRoute requiredPermission="rendimiento" />}>
        <Route path="/rendimiento" element={<Rendimiento />} />
      </Route>
    </Routes>
  );
};
