import { useEffect, useState, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./VerMedicos.module.css";
import { medicoService } from "../../../services/Medicos/verMedicosService";
import type { Medico } from "../../../services/Medicos/registrarMedicoService";
import { EncabezadoModulo } from "../../../components/EncabezadoModulo";

export const VerMedicos = () => {
  const navigate = useNavigate();

  /* === VARIABLES DE ESTADO === */
  const [medicos, setMedicos] = useState<Medico[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalMedicos, setTotalMedicos] = useState(0);

  // Estados para búsqueda
  const [searchInputValue, setSearchInputValue] = useState("");
  const [activeSearchValue, setActiveSearchValue] = useState("");

  // Estados para filtros
  const [estadoFiltro, setEstadoFiltro] = useState<
    "activo" | "inactivo" | "todos"
  >("todos");

  // Estados para paginación
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const recordsPerPage = 15;

  // Referencia para saber si es la primera carga
  const isFirstLoad = useRef(true);

  /* === LÓGICA === */

  // Cargar médicos
  const loadMedicos = useCallback(async () => {
    try {
      setLoading(true);

      const offset = (currentPage - 1) * recordsPerPage;

      const { data, total } = await medicoService.getMedicos({
        searchValue: activeSearchValue || undefined,
        estado: estadoFiltro,
        limit: recordsPerPage,
        offset,
      });

      setMedicos(data);
      setTotalMedicos(total);
      setTotalPages(Math.ceil(total / recordsPerPage));
    } catch (err) {
      console.error("Error cargando médicos:", err);
    } finally {
      setLoading(false);
    }
  }, [activeSearchValue, estadoFiltro, currentPage]);

  // Cargar al montar el componente
  useEffect(() => {
    if (isFirstLoad.current) {
      isFirstLoad.current = false;
      loadMedicos();
    }
  }, [loadMedicos]);

  // Cargar cuando cambien los filtros
  useEffect(() => {
    if (!isFirstLoad.current) {
      loadMedicos();
    }
  }, [estadoFiltro, currentPage, loadMedicos]);

  // Buscar médicos
  const handleSearch = () => {
    setActiveSearchValue(searchInputValue);
    setCurrentPage(1);
  };

  // Limpiar búsqueda
  const handleClearSearch = () => {
    setSearchInputValue("");
    setActiveSearchValue("");
    setCurrentPage(1);
  };

  // Cambiar filtro de estado
  const handleEstadoChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value as "activo" | "inactivo" | "todos";
    setEstadoFiltro(value);
    setCurrentPage(1);
  };

  // Cambiar página
  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  // Navegar a editar médico
  const handleRowClick = (cedula: string) => {
    navigate(`/medicos/editar-medico?cedula=${cedula}`);
  };

  // Navegar a agregar médico
  const handleAgregarMedico = () => {
    navigate("/medicos/registrar-medico");
  };

  /* === RENDERIZADO === */
  return (
    <section className={`${styles.medicosContainer} content`}>
      <header>
        <h3>
          Total de Médicos Registrados: <span>{totalMedicos}</span>
        </h3>
        {/* Agregar Médico */}
        <button className={styles.agregarButton} onClick={handleAgregarMedico}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
            <circle cx="8.5" cy="7" r="4"></circle>
            <line x1="20" y1="8" x2="20" y2="14"></line>
            <line x1="23" y1="11" x2="17" y2="11"></line>
          </svg>
          Agregar Médico
        </button>
      </header>

      <div className={styles.controlPanel}>
        {/* === PANEL DE CONTROL === */}

        {/* Buscador */}
        <div className={styles.search} style={{ display: "none" }}>
          <div className={styles.searchCriterionWrapper}>
            <label className={styles.searchCriterion} htmlFor="criterion">
              Criterio
            </label>
            <select id="criterion">
              <option value="">...</option>
              <option value="cedula_medico">Cédula</option>
              <option value="nombres">Nombre</option>
              <option value="apellidos">Apellidos</option>
            </select>
          </div>

          <label className={styles.searchValue}>
            <input
              type="text"
              className={`${styles.input} ${styles.searchInput}`}
              value={searchInputValue}
              onChange={(e) => setSearchInputValue(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === "Enter") {
                  handleSearch();
                }
              }}
              placeholder="Ingresa valor a buscar..."
            />
          </label>
          <button
            className={styles.searchButton}
            onClick={handleSearch}
            disabled={!searchInputValue.trim()}
          >
            Buscar
          </button>
          {activeSearchValue && (
            <button className={styles.clearButton} onClick={handleClearSearch}>
              Limpiar
            </button>
          )}
        </div>
      </div>

      {/* Filtros */}
      <div className={styles.filterWrapper}>
        <label htmlFor="estadoFiltro">Estado:</label>
        <select
          id="estadoFiltro"
          value={estadoFiltro}
          onChange={handleEstadoChange}
          className={styles.filterSelect}
        >
          <option value="todos">Todos</option>
          <option value="activo">Activos</option>
          <option value="inactivo">Inactivos</option>
        </select>
      </div>

      {/* === MÉDICOS ===*/}
      {loading ? (
        <div className={styles.loading}>Cargando médicos...</div>
      ) : (
        <>
          <div className={styles.tableWrapper}>
            <table className={styles.tableMedicos}>
              <thead>
                <tr>
                  <th>Cédula</th>
                  <th>Nombres</th>
                  <th>Apellidos</th>
                  <th>Teléfono</th>
                  <th>Especialidad</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {medicos.length === 0 ? (
                  <tr>
                    <td colSpan={6} className={styles.noData}>
                      No se encontraron médicos
                    </td>
                  </tr>
                ) : (
                  medicos.map((medico) => (
                    <tr
                      key={medico.cedula_medico}
                      onClick={() => handleRowClick(medico.cedula_medico)}
                      className={styles.clickableRow}
                      title="Haz clic para editar este médico"
                    >
                      <td>{medico.cedula_medico}</td>
                      <td>{medico.nombres}</td>
                      <td>{medico.apellidos}</td>
                      <td>{medico.telefono || "N/A"}</td>
                      <td>{medico.especialidad || "N/A"}</td>
                      <td>
                        <span
                          className={`${styles.status} ${medico.estado_medico === "activo" ? styles.statusActivo : styles.statusInactivo}`}
                        >
                          {medico.estado_medico === "activo"
                            ? "Activo"
                            : "Inactivo"}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* === PAGINACIÓN === */}
          {totalPages > 1 && (
            <div className={styles.pagination}>
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className={styles.pageButton}
              >
                &lt;
              </button>
              <span className={styles.pageInfo}>
                Página {currentPage} de {totalPages}
              </span>
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className={styles.pageButton}
              >
                &gt;
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
};
