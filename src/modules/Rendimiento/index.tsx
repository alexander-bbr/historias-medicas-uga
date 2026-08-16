import { useState } from "react";
import styles from "./Rendimiento.module.css";
import { rendimientoService } from "../../services/Rendimiento/rendimientoService";
import type {
  RendimientoPorCliente,
  TotalesRendimiento,
  FiltrosRendimiento,
} from "../../services/Rendimiento/rendimientoService";
import { EncabezadoModulo } from "../../components/EncabezadoModulo";
import { Torta } from "./Graficas/Torta";
import { Barras } from "./Graficas/Barras";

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

  const [planesData, setPlanesData] = useState<RendimientoPorCliente[]>([]);
  const [planesTotales, setPlanesTotales] = useState<TotalesRendimiento | null>(
    null,
  );

  // Estado para el resumen de casos por mes
  const [resumenCasos, setResumenCasos] = useState<{
    meses: string[];
    mesesKeys: string[];
    datos: {
      empresa: { [mes: string]: number; total: number };
      seguro: { [mes: string]: number; total: number };
      hospitalizacion: { [mes: string]: number; total: number };
      casosSociales: { [mes: string]: number; total: number };
      planes: { [mes: string]: number; total: number };
    };
  } | null>(null);

  // Estado para el rendimiento de médicos
  const [rendimientoMedicos, setRendimientoMedicos] = useState<
    {
      cedula_medico: string;
      medico: string;
      tipo_caso: string;
      numero_casos: number;
    }[]
  >([]);

  // Validar que fechaDesde no sea mayor que fechaHasta
  const validarFechas = (desde: string, hasta: string): boolean => {
    if (!desde || !hasta) return true;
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
    if (!fechaDesde || !fechaHasta) {
      alert("Por favor, selecciona un periodo de tiempo");
      return;
    }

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
        planes,
        resumenCasos,
        rendimientoMedicos,
      ] = await Promise.all([
        rendimientoService.getRendimientoPorEmpresas(filtros),
        rendimientoService.getRendimientoPorSeguros(filtros),
        rendimientoService.getRendimientoParticulares(filtros),
        rendimientoService.getRendimientoCasosSociales(filtros),
        rendimientoService.getRendimientoHospitalizacion(filtros),
        rendimientoService.getRendimientoPorPlanes(filtros),
        rendimientoService.getResumenCasosPorMes(filtros),
        rendimientoService.getRendimientoMedicos(filtros),
      ]);

      setEmpresasData(empresas.datos);
      setEmpresasTotales(empresas.totales);

      setSegurosData(seguros.datos);
      setSegurosTotales(seguros.totales);

      setParticularesTotales(particulares);

      setCasosSocialesTotales(casosSociales);

      setHospitalizacionTotales(hospitalizacion);

      setPlanesData(planes.datos);
      setPlanesTotales(planes.totales);

      setResumenCasos(resumenCasos);

      setRendimientoMedicos(rendimientoMedicos);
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

  // Renderizar la tabla de resumen de casos por mes
  const renderResumenCasos = () => {
    if (!resumenCasos || resumenCasos.mesesKeys.length === 0) {
      return (
        <tr>
          <td
            colSpan={
              resumenCasos?.mesesKeys.length
                ? resumenCasos.mesesKeys.length + 2
                : 3
            }
            className={styles.noData}
          >
            No hay datos de casos para el período seleccionado
          </td>
        </tr>
      );
    }

    const { mesesKeys, datos } = resumenCasos;
    const categorias = [
      { key: "empresa", label: "EMPRESAS" },
      { key: "seguro", label: "SEGUROS" },
      { key: "hospitalizacion", label: "HOSPITALIZACION" },
      { key: "casosSociales", label: "CASOS SOCIALES" },
      { key: "planes", label: "PLANES" },
    ];

    // Calcular totales por mes (suma de todas las categorías)
    const totalesPorMes: { [mes: string]: number } = {};
    mesesKeys.forEach((mesKey: string) => {
      totalesPorMes[mesKey] = 0;
      categorias.forEach((cat) => {
        totalesPorMes[mesKey] +=
          datos[cat.key as keyof typeof datos][mesKey] || 0;
      });
    });

    // Calcular total general (suma de todos los meses de todas las categorías)
    let totalGeneral = 0;
    categorias.forEach((cat) => {
      totalGeneral += datos[cat.key as keyof typeof datos].total;
    });

    return (
      <>
        {categorias.map((cat) => (
          <tr key={cat.key} className={styles.filaDatos}>
            <td className={styles.colTexto}>{cat.label}</td>
            {mesesKeys.map((mesKey: string) => (
              <td key={mesKey} className={styles.colNumber}>
                {datos[cat.key as keyof typeof datos][mesKey] || 0}
              </td>
            ))}
            <td className={styles.colTotal}>
              {datos[cat.key as keyof typeof datos].total}
            </td>
          </tr>
        ))}
        <tr className={styles.filaTotal}>
          <td className={styles.colNumber}>TOTAL</td>
          {mesesKeys.map((mesKey: string) => (
            <td key={mesKey} className={styles.colNumber}>
              {totalesPorMes[mesKey] || 0}
            </td>
          ))}
          <td className={styles.colNumber}>{totalGeneral}</td>
        </tr>
      </>
    );
  };

  /* === RENDERIZADO === */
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
            {/* Resumen de las Empresas */}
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

            {/* Resumen de los Seguros */}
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

            {/* Resumen de los Particulares */}
            <div className={styles.tableWrapper}>
              <table className={styles.tableRendimiento}>
                <thead>
                  <tr className={styles.tableName}>
                    <th colSpan={8}>PARTICULARES</th>
                  </tr>
                  <tr className={styles.headerRow}>
                    <th className={styles.colTexto}>{null}</th>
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
                    <th className={styles.colTexto}>{null}</th>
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
                    <th colSpan={8}>HOSPITALIZACIONES</th>
                  </tr>
                  <tr className={styles.headerRow}>
                    <th className={styles.colTexto}>{null}</th>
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

            {/* Rendimiento de Médicos */}
            <div className={styles.tableWrapper}>
              <table className={styles.tableRendimiento}>
                <thead>
                  <tr className={styles.tableName}>
                    <th colSpan={3}>RENDIMIENTO DE MÉDICOS</th>
                  </tr>
                  <tr className={styles.headerRow}>
                    <th className={styles.colTexto}>MÉDICO</th>
                    <th className={styles.colTexto}>TIPO DE CASO</th>
                    <th className={styles.colNumber}>N° DE CASOS</th>
                  </tr>
                </thead>
                <tbody>
                  {rendimientoMedicos.length === 0 ? (
                    <tr>
                      <td colSpan={3} className={styles.noData}>
                        No hay datos de médicos para el período seleccionado
                      </td>
                    </tr>
                  ) : (
                    rendimientoMedicos.map((item, index) => (
                      <tr
                        key={`${item.cedula_medico}-${item.tipo_caso}-${index}`}
                        className={styles.filaDatos}
                      >
                        <td className={styles.colTexto}>{item.medico}</td>
                        <td className={styles.colTexto}>{item.tipo_caso}</td>
                        <td className={styles.colNumber}>
                          {item.numero_casos}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Resumen de Casos por Mes */}
            <div className={styles.tableWrapper}>
              <table className={styles.tableRendimiento}>
                <thead>
                  <tr className={styles.tableName}>
                    <th
                      colSpan={
                        resumenCasos?.mesesKeys.length
                          ? resumenCasos.mesesKeys.length + 2
                          : 3
                      }
                    >
                      RESUMEN DE CASOS
                    </th>
                  </tr>
                  <tr className={styles.headerRow}>
                    <th className={styles.colTexto}>TIPO</th>
                    {resumenCasos?.mesesKeys.map(
                      (mesKey: string, index: number) => (
                        <th key={mesKey} className={styles.colNumber}>
                          {resumenCasos.meses[index] || mesKey}
                        </th>
                      ),
                    )}
                    <th className={styles.colTotal}>TOTAL</th>
                  </tr>
                </thead>
                <tbody>{renderResumenCasos()}</tbody>
              </table>
            </div>

            {/* Gráfica de Torta */}
            {resumenCasos && <Torta datos={resumenCasos.datos} />}

            {/* Gráfica de Barras */}
            {resumenCasos && (
              <Barras
                datos={resumenCasos.datos}
                meses={resumenCasos.meses}
                mesesKeys={resumenCasos.mesesKeys}
              />
            )}
          </section>
        )}
      </section>
    </>
  );
};
