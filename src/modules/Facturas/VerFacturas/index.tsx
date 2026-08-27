import { useEffect, useState, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./VerFacturas.module.css";
import type {
  Factura,
  FacturaFilters,
} from "../../../services/Facturas/verFacturasService";
import { facturaService } from "../../../services/Facturas/verFacturasService";
import {
  obtenerFacturasDesde,
  eliminarFacturasEnCascada,
} from "../../../services/Facturas/registrarFacturaService";

export const VerFacturas = () => {
  const navigate = useNavigate();

  /* === VARIABLES DE ESTADO === */
  const [facturas, setFacturas] = useState<Factura[]>([]);
  const [loading, setLoading] = useState(true);
  const [modoEliminacion, setModoEliminacion] = useState(false);
  const [facturasSeleccionadas, setFacturasSeleccionadas] = useState<string[]>(
    [],
  );
  const [facturaSeleccionadaInicio, setFacturaSeleccionadaInicio] = useState<
    string | null
  >(null);

  // Estados para filtros y búsqueda
  const [searchCriterion, setSearchCriterion] = useState<
    "id_factura" | "id_historia" | "cedula_paciente" | ""
  >("");
  const [searchInputValue, setSearchInputValue] = useState("");
  const [activeSearchCriterion, setActiveSearchCriterion] = useState<
    "id_factura" | "id_historia" | "cedula_paciente" | ""
  >("");
  const [activeSearchValue, setActiveSearchValue] = useState("");

  // Filtros (TODOS Activados por defecto)
  const [selectedStatus, setSelectedStatus] = useState<
    ("PROCESADA" | "ANULADA" | "NOTA DE CREDITO")[]
  >(["PROCESADA", "ANULADA", "NOTA DE CREDITO"]);

  // Ordenamiento (fecha_creacion ASC. por defecto - más antiguos primero)
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  // Estados para paginación
  const [currentPage, setCurrentPage] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const recordsPerPage = 50;

  // Referencia para saber si es la primera carga
  const isFirstLoad = useRef(true);

  /* === LÓGICA === */

  // Función para formatear la fecha sin zona horaria
  const formatFecha = (fecha: string) => {
    if (!fecha) return "N/A";
    // Dividir la fecha en partes (YYYY-MM-DD)
    const partes = fecha.split("T")[0].split("-");
    if (partes.length === 3) {
      const año = partes[0];
      const mes = partes[1];
      const dia = partes[2];
      // Formato: DD/MM/YYYY
      return `${dia}/${mes}/${año}`;
    }
    return fecha;
  };

  // Cargar facturas cuando cambien los filtros o la página
  const loadFacturas = useCallback(async () => {
    try {
      setLoading(true);

      const offset = (currentPage - 1) * recordsPerPage;

      if (selectedStatus.length === 0) {
        setFacturas([]);
        setTotalRecords(0);
        setTotalPages(0);
        setLoading(false);
        return;
      }

      const filters: FacturaFilters = {
        searchCriterion: activeSearchCriterion || undefined,
        searchValue: activeSearchValue || undefined,
        estatus: selectedStatus,
        sortOrder,
        limit: recordsPerPage,
        offset,
      };

      const { data, total } = await facturaService.getFacturas(filters);
      setFacturas(data);
      setTotalRecords(total);
      setTotalPages(Math.ceil(total / recordsPerPage));
    } catch (err) {
      console.error("Error cargando facturas:", err);
    } finally {
      setLoading(false);
    }
  }, [
    activeSearchCriterion,
    activeSearchValue,
    selectedStatus,
    sortOrder,
    currentPage,
  ]);

  // Cargar todas las facturas al montar el componente
  useEffect(() => {
    if (isFirstLoad.current) {
      isFirstLoad.current = false;
      loadFacturas();
    }
  }, [loadFacturas]);

  // Cargar facturas cuando cambien los filtros (excluyendo búsqueda)
  useEffect(() => {
    if (!isFirstLoad.current) {
      loadFacturas();
    }
  }, [selectedStatus, sortOrder, currentPage, loadFacturas]);

  // Búsqueda específica
  const handleSearch = () => {
    setActiveSearchCriterion(searchCriterion);
    setActiveSearchValue(searchInputValue);
    setCurrentPage(1);
  };

  // limpiar búsqueda específica
  const handleClearSearch = () => {
    setSearchCriterion("");
    setSearchInputValue("");
    setActiveSearchCriterion("");
    setActiveSearchValue("");
    setCurrentPage(1);
  };

  // Manejar filtros
  const handleStatusChange = (
    status: "PROCESADA" | "ANULADA" | "NOTA DE CREDITO",
    checked: boolean,
  ) => {
    setCurrentPage(1);
    if (checked) {
      setSelectedStatus((prev) => [...prev, status]);
    } else {
      setSelectedStatus((prev) => prev.filter((s) => s !== status));
    }
  };

  // Ordenar Facturas
  const handleSortChange = (value: string) => {
    setCurrentPage(1);
    if (value === "1") {
      setSortOrder("asc");
    } else if (value === "2") {
      setSortOrder("desc");
    }
  };

  // Cambiar de página
  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  // Calcular rango de registros mostrados
  const startRecord = (currentPage - 1) * recordsPerPage + 1;
  const endRecord = Math.min(currentPage * recordsPerPage, totalRecords);

  // Verificar si hay búsqueda activa
  const hasActiveSearch = activeSearchCriterion && activeSearchValue;

  // Verificar si hay estatus seleccionados
  const hasSelectedStatus = selectedStatus.length > 0;

  // Navegar a editar factura
  const handleRowClick = (idFactura: string) => {
    if (!modoEliminacion) {
      navigate(`/facturas/editar-factura?id=${idFactura}`);
    }
  };

  // Función para obtener el titular mostrado
  const getTitularMostrado = (factura: Factura) => {
    if (factura.titular) return factura.titular;
    if (factura.empresa?.nombre) return factura.empresa.nombre;
    if (factura.seguro?.nombre) return factura.seguro.nombre;
    if (factura.nuevo_titular) return factura.nuevo_titular;
    return "N/A";
  };

  // Función para obtener el tipo de ingreso mostrado
  const getTipoIngresoMostrado = (factura: Factura) => {
    if (factura.empresa) return "EMPRESA";
    if (factura.seguro) return "SEGURO";
    if (factura.tipo_ingreso) return factura.tipo_ingreso;
    return "N/A";
  };

  // === FUNCIONES PARA EL MODO DE ELIMINACIÓN ===

  // Activar/Desactivar modo de eliminación
  const toggleModoEliminacion = () => {
    setModoEliminacion(!modoEliminacion);
    setFacturasSeleccionadas([]);
    setFacturaSeleccionadaInicio(null);
  };

  // Manejar selección de una factura
  const handleSeleccionarFactura = async (
    idFactura: string,
    fechaCreacion: string,
  ) => {
    if (!modoEliminacion) return;

    // Si ya hay una factura seleccionada y es diferente, deseleccionar todo
    if (facturaSeleccionadaInicio && facturaSeleccionadaInicio !== idFactura) {
      setFacturasSeleccionadas([]);
      setFacturaSeleccionadaInicio(null);
      return;
    }

    // Si es la misma factura, deseleccionar
    if (facturaSeleccionadaInicio === idFactura) {
      setFacturasSeleccionadas([]);
      setFacturaSeleccionadaInicio(null);
      return;
    }

    // Obtener todas las facturas desde esa fecha en adelante
    try {
      const facturasDesde = await obtenerFacturasDesde(fechaCreacion);
      const ids = facturasDesde.map((f: any) => f.id_factura);
      setFacturasSeleccionadas(ids);
      setFacturaSeleccionadaInicio(idFactura);
    } catch (error) {
      console.error("Error obteniendo facturas:", error);
      alert("Error al obtener las facturas a eliminar");
    }
  };

  // Verificar si una factura está seleccionada
  const isFacturaSeleccionada = (idFactura: string) => {
    return facturasSeleccionadas.includes(idFactura);
  };

  // Eliminar facturas seleccionadas
  const handleEliminarFacturas = async () => {
    if (facturasSeleccionadas.length === 0) {
      alert("Selecciona al menos una factura para eliminar");
      return;
    }

    // Obtener la primera y última factura seleccionada
    const primeraFactura = facturas.find(
      (f) => f.id_factura === facturaSeleccionadaInicio,
    );
    const ultimaFactura =
      facturasSeleccionadas.length > 0
        ? facturas.find(
            (f) =>
              f.id_factura ===
              facturasSeleccionadas[facturasSeleccionadas.length - 1],
          )
        : null;

    const mensaje =
      `¿Estás seguro de eliminar todas las facturas desde "${primeraFactura?.id_factura || "?"}" hasta "${ultimaFactura?.id_factura || "?"}"?\n\n` +
      `Se eliminarán ${facturasSeleccionadas.length} facturas y sus historias médicas asociadas.\n\n` +
      `Esta acción no se puede deshacer.`;

    if (!confirm(mensaje)) {
      return;
    }

    try {
      setLoading(true);

      // Obtener los IDs de historia de las facturas seleccionadas
      const facturasData = facturas.filter((f) =>
        facturasSeleccionadas.includes(f.id_factura),
      );
      const idsHistoria = facturasData
        .map((f) => f.id_historia)
        .filter((id) => id !== null) as number[];

      // Eliminar en cascada
      const resultado = await eliminarFacturasEnCascada(idsHistoria);

      alert(
        `Facturas eliminadas exitosamente.\n\nEl próximo Nro. de Historia será: ${resultado.nextId}`,
      );

      // Resetear modo de eliminación
      setModoEliminacion(false);
      setFacturasSeleccionadas([]);
      setFacturaSeleccionadaInicio(null);

      // Recargar facturas
      await loadFacturas();
    } catch (error: any) {
      console.error("Error eliminando facturas:", error);
      alert(`Error al eliminar facturas: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  /* === RENDERIZADO === */
  return (
    <section className={`${styles.facturas} content`}>
      <div className={styles.titleWrapper}>
        <h2 className={styles.facturasTitle}>Facturas Registradas</h2>

        {/* Eliminar Facturas */}
        <div className={styles.deleteButtonsWrapper}>
          <button
            className={
              modoEliminacion ? styles.cancelDeleteButton : styles.deleteButton
            }
            onClick={toggleModoEliminacion}
            disabled={loading}
          >
            {modoEliminacion ? "Cancelar Eliminación" : "Eliminar Facturas"}
          </button>
          {modoEliminacion && facturasSeleccionadas.length > 0 && (
            <button
              className={styles.confirmDeleteButton}
              onClick={handleEliminarFacturas}
              disabled={loading}
            >
              Eliminar ({facturasSeleccionadas.length} Facturas)
            </button>
          )}
        </div>
      </div>

      {/* === PANEL DE CONTROL === */}
      <section className={styles.controlPanel}>
        {/* Buscador */}
        <div className={styles.search}>
          <div className={styles.searchCriterionWrapper}>
            <label className={styles.searchCriterion} htmlFor="criterion">
              Criterio
            </label>
            <select
              id="criterion"
              value={searchCriterion}
              onChange={(e) => setSearchCriterion(e.target.value as any)}
            >
              <option value="">...</option>
              <option value="id_factura">Código de la Factura</option>
              <option value="id_historia">Nro. Historia</option>
              <option value="cedula_paciente">Cédula (Paciente)</option>
            </select>
          </div>

          <label className={styles.searchValue} htmlFor="searchInput">
            <input
              id="searchInput"
              className={`${styles.input} ${styles.searchInput}`}
              type="text"
              value={searchInputValue}
              onChange={(e) => setSearchInputValue(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === "Enter" && searchCriterion && searchInputValue) {
                  handleSearch();
                }
              }}
              placeholder="Ingrese valor a buscar..."
            />
          </label>
          <button
            className={styles.searchButton}
            type="button"
            onClick={handleSearch}
            disabled={
              !searchCriterion || !searchInputValue || !hasSelectedStatus
            }
          >
            Buscar
          </button>
          {hasActiveSearch && (
            <button
              className={styles.clearButton}
              type="button"
              onClick={handleClearSearch}
            >
              Limpiar
            </button>
          )}
        </div>

        {/* Filtros y Acciones */}
        <div className={styles.filterRow}>
          <div className={styles.filter}>
            <label htmlFor="procesadas">
              <input
                id="procesadas"
                type="checkbox"
                checked={selectedStatus.includes("PROCESADA")}
                onChange={(e) =>
                  handleStatusChange("PROCESADA", e.target.checked)
                }
              />
              Facturas Procesadas
            </label>

            <label htmlFor="anuladas">
              <input
                id="anuladas"
                type="checkbox"
                checked={selectedStatus.includes("ANULADA")}
                onChange={(e) =>
                  handleStatusChange("ANULADA", e.target.checked)
                }
              />
              Facturas Anuladas
            </label>

            <label htmlFor="notasCredito">
              <input
                id="notasCredito"
                type="checkbox"
                checked={selectedStatus.includes("NOTA DE CREDITO")}
                onChange={(e) =>
                  handleStatusChange("NOTA DE CREDITO", e.target.checked)
                }
              />
              Notas de Crédito
            </label>
          </div>
        </div>

        {/* Ordenamiento */}
        <label htmlFor="sorting" className={styles.sorting}>
          Ordenar Por
          <select
            id="sorting"
            value={sortOrder === "asc" ? "1" : "2"}
            onChange={(e) => handleSortChange(e.target.value)}
          >
            <option value="1">Más antiguos primero</option>
            <option value="2">Más recientes primero</option>
          </select>
        </label>
      </section>

      {/* === FACTURAS === */}
      {loading ? (
        <div className={styles.loading}>Cargando facturas...</div>
      ) : !hasSelectedStatus ? (
        <div className={styles.noStatusSelected}>
          <p>Activa al menos un filtro para ver las facturas</p>
        </div>
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.tableFacturas}>
            <thead>
              <tr>
                {modoEliminacion && (
                  <th style={{ width: "40px" }}>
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
                      className="feather feather-trash"
                    >
                      <polyline points="3 6 5 6 21 6"></polyline>
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                  </th>
                )}
                <th>Código Factura</th>
                <th>Código Control</th>
                <th>Nro. Historia</th>
                <th>Titular</th>
                <th>Cédula (Paciente)</th>
                <th>Nombres</th>
                <th>Apellidos</th>
                <th>Tipo Ingreso</th>
                <th>Estatus</th>
                <th>Fecha Emisión</th>
              </tr>
            </thead>
            <tbody>
              {facturas.length === 0 ? (
                <tr>
                  <td
                    colSpan={modoEliminacion ? 11 : 10}
                    className={styles.noData}
                  >
                    No se encontraron facturas con los filtros seleccionados
                  </td>
                </tr>
              ) : (
                facturas.map((factura) => {
                  const seleccionada = isFacturaSeleccionada(
                    factura.id_factura,
                  );
                  return (
                    <tr
                      key={factura.id_factura}
                      onClick={() => handleRowClick(factura.id_factura)}
                      className={`${styles.clickableRow} ${seleccionada ? styles.filaSeleccionada : ""}`}
                      title={
                        modoEliminacion
                          ? "Haz clic para seleccionar esta factura y todas las siguientes"
                          : "Haz clic para editar esta factura"
                      }
                    >
                      {modoEliminacion && (
                        <td
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSeleccionarFactura(
                              factura.id_factura,
                              factura.fecha_creacion,
                            );
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={seleccionada}
                            onChange={() => {}}
                            className={styles.checkbox}
                          />
                        </td>
                      )}
                      <td>{factura.id_factura}</td>
                      <td>{factura.codigo_control}</td>
                      <td>{factura.id_historia || "N/A"}</td>
                      <td>{getTitularMostrado(factura)}</td>
                      <td>
                        {factura.historia?.paciente?.cedula_paciente || "N/A"}
                      </td>
                      <td>{factura.historia?.paciente?.nombres || "N/A"}</td>
                      <td>{factura.historia?.paciente?.apellidos || "N/A"}</td>
                      <td>{getTipoIngresoMostrado(factura)}</td>
                      <td>
                        <span
                          className={`${styles.status} ${styles[factura.estatus.toLowerCase().replace(" ", "_")]}`}
                        >
                          {factura.estatus}
                        </span>
                      </td>
                      <td>{formatFecha(factura.fecha_emision)}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>

          {/* === PAGINACIÓN === */}
          <div className={styles.pagination}>
            <span>
              {totalRecords > 0 ? `${startRecord}-${endRecord}` : "0"} de{" "}
              {totalRecords}
            </span>
            <div className={styles.pageButtons}>
              <button
                className={styles.pageButton}
                type="button"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1 || !hasSelectedStatus}
              >
                &lt;
              </button>
              <button
                className={styles.pageButton}
                type="button"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={
                  currentPage === totalPages ||
                  totalPages === 0 ||
                  !hasSelectedStatus
                }
              >
                &gt;
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
