import { NavLink } from "react-router-dom";
import styles from "./Sidebar.module.css";

export const Sidebar = () => {
  return (
    <nav className={styles.sidebar} id="sidebar">
      <ul>
        <li>
          <NavLink to="/">Incio</NavLink>
        </li>
        <li>
          <NavLink to="/facturas">Facturas</NavLink>
        </li>
        <li>
          <NavLink to="/rendimiento">Rendimiento</NavLink>
        </li>
      </ul>
    </nav>
  );
};
