import { useState } from "react";
import styles from "./Rendimiento.module.css";
import { rendimientoService } from "../../services/Rendimiento/rendimientoService";
import type {
  RendimientoPorCliente,
  TotalesRendimiento,
  FiltrosRendimiento,
} from "../../services/Rendimiento/rendimientoService";
import { EncabezadoModulo } from "../../components/EncabezadoModulo";

export const Rendimiento = () => {
  /* === VARIABLES DE ESTADO === */
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Estados para las fechas
  const [fechaDesde, setFechaDesde] = useState<string>("");
  const [fechaHasta, setFechaHasta] = useState<string>("");
  const [periodoSeleccionado, setPeriodoSeleccionado] = useState(false);

  // Estados para cada sección
  const [empresasData, setEmpresasData] = useState<RendimientoPorCliente[]>([]);
  const [empresasTotales, setEmpresasTotales] =
    useState<TotalesRendimiento | null>(null);

  const [segurosData, setSegurosData] = useState<RendimientoPorCliente[]>([]);
  const [segurosTotales, setSegurosTotales] =
    useState<TotalesRendimiento | null>(null);

  const [particularesTotales, setParticularesTotales] =
    useState<TotalesRendimiento | null>(null);

  const [casosSocialesTotales, setCasosSocialesTotales] =
    useState<TotalesRendimiento | null>(null);

  const [hospitalizacionTotales, setHospitalizacionTotales] =
    useState<TotalesRendimiento | null>(null);

  const [maternidadTotales, setMaternidadTotales] =
    useState<TotalesRendimiento | null>(null);

  const [planesData, setPlanesData] = useState<RendimientoPorCliente[]>([]);
  const [planesTotales, setPlanesTotales] = useState<TotalesRendimiento | null>(
    null,
  );

  // Validar que fechaDesde no sea mayor que fechaHasta
  const validarFechas = (desde: string, hasta: string): boolean => {
    if (!desde || !hasta) return true; // Si alguna está vacía, no validamos
    return new Date(desde) <= new Date(hasta);
  };

  // Manejar cambio en fecha Desde
  const handleFechaDesdeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setFechaDesde(value);
    setPeriodoSeleccionado(false);
  };

  // Manejar cambio en fecha Hasta
  const handleFechaHastaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setFechaHasta(value);
    setPeriodoSeleccionado(false);
  };

  // Cargar los datos
  const handleCargarDatos = async () => {
    // Validar que ambos campos estén llenos
    if (!fechaDesde || !fechaHasta) {
      alert("Por favor, selecciona un periodo de tiempo");
      return;
    }

    // Validar que fechaDesde no sea mayor que fechaHasta
    if (!validarFechas(fechaDesde, fechaHasta)) {
      alert("La fecha 'Desde' no puede ser mayor que la fecha 'Hasta'");
      return;
    }

    setPeriodoSeleccionado(true);
    await cargarDatos();
  };

  // Función para cargar los datos con los filtros
  const cargarDatos = async () => {
    try {
      setLoading(true);
      setError(null);

      const filtros: FiltrosRendimiento = {
        fechaDesde,
        fechaHasta,
      };

      // Cargar todos los datos en paralelo
      const [
        empresas,
        seguros,
        particulares,
        casosSociales,
        hospitalizacion,
        maternidad,
        planes,
      ] = await Promise.all([
        rendimientoService.getRendimientoPorEmpresas(filtros),
        rendimientoService.getRendimientoPorSeguros(filtros),
        rendimientoService.getRendimientoParticulares(filtros),
        rendimientoService.getRendimientoCasosSociales(filtros),
        rendimientoService.getRendimientoHospitalizacion(filtros),
        rendimientoService.getRendimientoMaternidad(filtros),
        rendimientoService.getRendimientoPorPlanes(filtros),
      ]);

      setEmpresasData(empresas.datos);
      setEmpresasTotales(empresas.totales);

      setSegurosData(seguros.datos);
      setSegurosTotales(seguros.totales);

      setParticularesTotales(particulares);

      setCasosSocialesTotales(casosSociales);

      setHospitalizacionTotales(hospitalizacion);

      setMaternidadTotales(maternidad);

      setPlanesData(planes.datos);
      setPlanesTotales(planes.totales);
    } catch (error) {
      console.error("Error cargando datos de rendimiento:", error);
      setError("Error al cargar los datos de rendimiento");
    } finally {
      setLoading(false);
    }
  };

  // Formatear moneda para facilitar la lectura
  const formatMoney = (valor: number) => {
    return rendimientoService.formatearMoneda(valor);
  };

  // Renderizar una fila de datos
  const renderFilaDatos = (item: RendimientoPorCliente) => (
    <tr key={item.cliente} className={styles.filaDatos}>
      <td className={styles.colTexto}>{item.cliente}</td>
      <td className={styles.colNumber}>{item.numero_casos}</td>
      <td className={styles.colNumber}>{formatMoney(item.suministros)}</td>
      <td className={styles.colNumber}>{formatMoney(item.cobrables)}</td>
      <td className={styles.colNumber}>{formatMoney(item.medicamentos)}</td>
      <td className={styles.colNumber}>
        {formatMoney(item.honorarios_servicios)}
      </td>
      <td className={styles.colNumber}>{formatMoney(item.total_clinica)}</td>
      <td className={styles.colNumber}>{formatMoney(item.total_general)}</td>
    </tr>
  );

  // Renderizar fila de totales
  const renderFilaTotales = (
    totales: TotalesRendimiento,
    label: string = "TOTAL",
  ) => (
    <tr className={styles.filaTotal}>
      <td className={styles.colTexto}>{label}</td>
      <td className={styles.colNumber}>{totales.numero_total_casos}</td>
      <td className={styles.colNumber}>
        {formatMoney(totales.total_suministros)}
      </td>
      <td className={styles.colNumber}>
        {formatMoney(totales.total_cobrables)}
      </td>
      <td className={styles.colNumber}>
        {formatMoney(totales.total_medicamentos)}
      </td>
      <td className={styles.colNumber}>
        {formatMoney(totales.total_honorarios_servicios)}
      </td>
      <td className={styles.colNumber}>{formatMoney(totales.total_clinica)}</td>
      <td className={styles.colNumber}>{formatMoney(totales.total_general)}</td>
    </tr>
  );

  return (
    <>
      <EncabezadoModulo
        title="Rendimiento"
        description="Resumen de rendimiento de los ingresos de la Clínica UGA"
      />

      <section className={`${styles.contenedorPrincipal} content`}>
        {/* === PANEL DE CONTROL === */}
        <section className={styles.rendimientoControlPanel}>
          <h2>Período</h2>

          <div className={styles.controlsContainer}>
            {/* Fecha Desde */}
            <div className={styles.rendimientoInputWrapper}>
              <label htmlFor="fromDate">Fecha Desde</label>
              <input
                id="fromDate"
                className={styles.dateInput}
                type="date"
                value={fechaDesde}
                onChange={handleFechaDesdeChange}
              />
            </div>

            {/* Fecha Hasta */}
            <div className={styles.rendimientoInputWrapper}>
              <label htmlFor="toDate">Fecha Hasta</label>
              <input
                id="toDate"
                className={styles.dateInput}
                type="date"
                value={fechaHasta}
                onChange={handleFechaHastaChange}
              />
            </div>

            <button
              className={styles.searchButton}
              onClick={handleCargarDatos}
              disabled={loading}
            >
              {loading ? "Cargando..." : "Buscar"}
            </button>
          </div>
        </section>

        {/* === RENDIMIENTO === */}
        {!periodoSeleccionado ? (
          <div className={styles.initialMessage}>
            <p>Selecciona un período de fechas para ver el rendimiento</p>
          </div>
        ) : loading ? (
          <div className={styles.loading}>
            <p>Cargando datos de rendimiento...</p>
          </div>
        ) : error ? (
          <div className={styles.error}>{error}</div>
        ) : (
          <section className={`${styles.tablesContainer} content`}>
            {/* Resumen por Empresas */}
            <div className={styles.tableWrapper}>
              <table className={styles.tableRendimiento}>
                <thead>
                  <tr className={styles.tableName}>
                    <th colSpan={8}>EMPRESA</th>
                  </tr>
                  <tr className={styles.headerRow}>
                    <th className={styles.colTexto}>CLIENTE</th>
                    <th className={styles.colNumber}>N° DE CASOS</th>
                    <th className={styles.colNumber}>SUMINISTROS</th>
                    <th className={styles.colNumber}>COBRABLES</th>
                    <th className={styles.colNumber}>MEDICAMENTOS</th>
                    <th className={styles.colNumber}>
                      HONORARIOS MEDICOS +<br></br>SERVICIOS AUXILIARES
                    </th>
                    <th className={styles.colNumber}>TOTAL CLINICA</th>
                    <th className={styles.colNumber}>TOTAL GENERAL</th>
                  </tr>
                </thead>
                <tbody>
                  {empresasData.length === 0 ? (
                    <tr>
                      <td colSpan={8} className={styles.noData}>
                        No hay datos de empresas para el período seleccionado
                      </td>
                    </tr>
                  ) : (
                    <>
                      {empresasData.map(renderFilaDatos)}
                      {empresasTotales && renderFilaTotales(empresasTotales)}
                    </>
                  )}
                </tbody>
              </table>
            </div>

            {/* Resumen por Seguros */}
            <div className={styles.tableWrapper}>
              <table className={styles.tableRendimiento}>
                <thead>
                  <tr className={styles.tableName}>
                    <th colSpan={8}>SEGUROS</th>
                  </tr>
                  <tr className={styles.headerRow}>
                    <th className={styles.colTexto}>CLIENTE</th>
                    <th className={styles.colNumber}>N° DE CASOS</th>
                    <th className={styles.colNumber}>SUMINISTROS</th>
                    <th className={styles.colNumber}>COBRABLES</th>
                    <th className={styles.colNumber}>MEDICAMENTOS</th>
                    <th className={styles.colNumber}>
                      HONORARIOS MEDICOS +<br></br>SERVICIOS AUXILIARES
                    </th>
                    <th className={styles.colNumber}>TOTAL CLINICA</th>
                    <th className={styles.colNumber}>TOTAL GENERAL</th>
                  </tr>
                </thead>
                <tbody>
                  {segurosData.length === 0 ? (
                    <tr>
                      <td colSpan={8} className={styles.noData}>
                        No hay datos de seguros para el período seleccionado
                      </td>
                    </tr>
                  ) : (
                    <>
                      {segurosData.map(renderFilaDatos)}
                      {segurosTotales && renderFilaTotales(segurosTotales)}
                    </>
                  )}
                </tbody>
              </table>
            </div>

            {/* Resumen por Particulares */}
            <div className={styles.tableWrapper}>
              <table className={styles.tableRendimiento}>
                <thead>
                  <tr className={styles.tableName}>
                    <th colSpan={8}>PARTICULARES</th>
                  </tr>
                  <tr className={styles.headerRow}>
                    <th className={styles.colTexto}>PARTICULARES</th>
                    <th className={styles.colNumber}>N° DE CASOS</th>
                    <th className={styles.colNumber}>SUMINISTROS</th>
                    <th className={styles.colNumber}>COBRABLES</th>
                    <th className={styles.colNumber}>MEDICAMENTOS</th>
                    <th className={styles.colNumber}>
                      HONORARIOS MEDICOS +<br></br>SERVICIOS AUXILIARES
                    </th>
                    <th className={styles.colNumber}>TOTAL CLINICA</th>
                    <th className={styles.colNumber}>TOTAL GENERAL</th>
                  </tr>
                </thead>
                <tbody>
                  {particularesTotales &&
                    renderFilaTotales(particularesTotales, "TOTAL")}
                </tbody>
              </table>
            </div>

            {/* Resumen de los Casos Sociales */}
            <div className={styles.tableWrapper}>
              <table className={styles.tableRendimiento}>
                <thead>
                  <tr className={styles.tableName}>
                    <th colSpan={8}>CASOS SOCIALES</th>
                  </tr>
                  <tr className={styles.headerRow}>
                    <th className={styles.colTexto}>CASOS SOCIALES</th>
                    <th className={styles.colNumber}>N° DE CASOS</th>
                    <th className={styles.colNumber}>SUMINISTROS</th>
                    <th className={styles.colNumber}>COBRABLES</th>
                    <th className={styles.colNumber}>MEDICAMENTOS</th>
                    <th className={styles.colNumber}>
                      HONORARIOS MEDICOS +<br></br>SERVICIOS AUXILIARES
                    </th>
                    <th className={styles.colNumber}>TOTAL CLINICA</th>
                    <th className={styles.colNumber}>TOTAL GENERAL</th>
                  </tr>
                </thead>
                <tbody>
                  {casosSocialesTotales &&
                    renderFilaTotales(casosSocialesTotales, "TOTAL")}
                </tbody>
              </table>
            </div>

            {/* Resumen de las Hospitalizaciones */}
            <div className={styles.tableWrapper}>
              <table className={styles.tableRendimiento}>
                <thead>
                  <tr className={styles.tableName}>
                    <th colSpan={8}>HOSPITALIZACION</th>
                  </tr>
                  <tr className={styles.headerRow}>
                    <th className={styles.colTexto}>HOSPITALIZACION</th>
                    <th className={styles.colNumber}>N° DE CASOS</th>
                    <th className={styles.colNumber}>SUMINISTROS</th>
                    <th className={styles.colNumber}>COBRABLES</th>
                    <th className={styles.colNumber}>MEDICAMENTOS</th>
                    <th className={styles.colNumber}>
                      HONORARIOS MEDICOS +<br></br>SERVICIOS AUXILIARES
                    </th>
                    <th className={styles.colNumber}>TOTAL CLINICA</th>
                    <th className={styles.colNumber}>TOTAL GENERAL</th>
                  </tr>
                </thead>
                <tbody>
                  {hospitalizacionTotales &&
                    renderFilaTotales(hospitalizacionTotales, "TOTAL")}
                </tbody>
              </table>
            </div>

            {/* Resumen de los Planes de Maternidad */}
            <div className={styles.tableWrapper}>
              <table className={styles.tableRendimiento}>
                <thead>
                  <tr className={styles.tableName}>
                    <th colSpan={8}>MATERNIDAD</th>
                  </tr>
                  <tr className={styles.headerRow}>
                    <th className={styles.colTexto}>MATERNIDAD</th>
                    <th className={styles.colNumber}>N° DE CASOS</th>
                    <th className={styles.colNumber}>SUMINISTROS</th>
                    <th className={styles.colNumber}>COBRABLES</th>
                    <th className={styles.colNumber}>MEDICAMENTOS</th>
                    <th className={styles.colNumber}>
                      HONORARIOS MEDICOS +<br></br>SERVICIOS AUXILIARES
                    </th>
                    <th className={styles.colNumber}>TOTAL CLINICA</th>
                    <th className={styles.colNumber}>TOTAL GENERAL</th>
                  </tr>
                </thead>
                <tbody>
                  {maternidadTotales &&
                    renderFilaTotales(maternidadTotales, "TOTAL")}
                </tbody>
              </table>
            </div>

            {/* Resumen por cada Plan */}
            <div className={styles.tableWrapper}>
              <table className={styles.tableRendimiento}>
                <thead>
                  <tr className={styles.tableName}>
                    <th colSpan={8}>PLANES</th>
                  </tr>
                  <tr className={styles.headerRow}>
                    <th className={styles.colTexto}>PLAN</th>
                    <th className={styles.colNumber}>N° DE CASOS</th>
                    <th className={styles.colNumber}>SUMINISTROS</th>
                    <th className={styles.colNumber}>COBRABLES</th>
                    <th className={styles.colNumber}>MEDICAMENTOS</th>
                    <th className={styles.colNumber}>
                      HONORARIOS MEDICOS +<br></br>SERVICIOS AUXILIARES
                    </th>
                    <th className={styles.colNumber}>TOTAL CLINICA</th>
                    <th className={styles.colNumber}>TOTAL GENERAL</th>
                  </tr>
                </thead>
                <tbody>
                  {planesData.length === 0 ? (
                    <tr>
                      <td colSpan={8} className={styles.noData}>
                        No hay datos de planes para el período seleccionado
                      </td>
                    </tr>
                  ) : (
                    <>
                      {planesData.map(renderFilaDatos)}
                      {planesTotales && renderFilaTotales(planesTotales)}
                    </>
                  )}
                </tbody>
              </table>
            </div>

            {/* Resumen de N° De Casos*/}
            <div className={styles.tableWrapper}>
              <table className={styles.tableRendimiento}>
                <thead>
                  <tr className={styles.tableName}>
                    <th colSpan={8}>RESUMEN DE CASOS</th>
                  </tr>
                  <tr className={styles.headerRow}>
                    <th className={styles.colTexto}>TIPO</th>
                    <th className={styles.colNumber}>N° DE CASOS</th>
                    <th className={styles.colNumber}>%</th>
                  </tr>
                </thead>
                <tbody>
                  {/*
                    TODO: Colocar el nro de casos de SEGUROS, EMPRESAS, HOSPITALIZACION y PLANES (Todo lo que no sea...)
                    Luego del N° DE CASOS, iría el porcentaje, que se haría en relación al TOTAL de los casos
                  */}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </section>
    </>
  );
};
