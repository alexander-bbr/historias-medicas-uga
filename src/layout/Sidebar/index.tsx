import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import styles from "./Sidebar.module.css";

export const Sidebar = () => {
  const { user, logout, hasPermission } = useAuth();

  const handleLogout = () => {
    logout();
  };

  // Si no hay un usuario autenticado, solo muestra el enlace del Sign In
  if (!user) {
    return (
      <nav className={styles.sidebar} id="sidebar">
        <ul>
          <li>
            <Link to="/sign-in">Iniciar Sesión</Link>
          </li>
        </ul>
      </nav>
    );
  }

  return (
    <nav className={styles.sidebar} id="sidebar">
      {/* === INFORMACIÓN DEL USUARIO ===*/}
      <section className={styles.userInfo}>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="38"
          height="38"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="feather feather-user"
        >
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
          <circle cx="12" cy="7" r="4"></circle>
        </svg>

        <p>
          {user.nombre} {user.apellido}
        </p>
      </section>

      {/* === LINKS === */}
      <ul>
        {/* Inicio */}
        <li>
          <Link to="/">Inicio</Link>
        </li>

        {/* Facturas */}
        <li>
          {hasPermission("facturas") && <Link to="/facturas">Facturas</Link>}
        </li>

        {/* Médicos */}
        <li>
          {hasPermission("medicos") && <Link to="/medicos">Médicos</Link>}
        </li>

        {/* Rendimiento */}
        <li>
          {hasPermission("rendimiento") && (
            <Link to="/rendimiento">Rendimiento</Link>
          )}
        </li>
      </ul>

      {/* Cerrar sesión */}
      <button onClick={handleLogout} className={styles.logoutButton}>
        Cerrar Sesión
      </button>
    </nav>
  );
};
