import { supabaseRequest } from "../supabaseClient";

export interface RendimientoPorCliente {
  cliente: string;
  numero_casos: number;
  suministros: number;
  cobrables: number;
  medicamentos: number;
  honorarios_servicios: number;
  total_clinica: number;
  total_general: number;
}

export interface TotalesRendimiento {
  numero_total_casos: number;
  total_suministros: number;
  total_cobrables: number;
  total_medicamentos: number;
  total_honorarios_servicios: number;
  total_clinica: number;
  total_general: number;
}

export interface RendimientoResponse {
  datos: RendimientoPorCliente[];
  totales: TotalesRendimiento;
}

export interface FiltrosRendimiento {
  fechaDesde?: string;
  fechaHasta?: string;
}

// Definir el tipo para los datos de categorías
type DatosCategoria = {
  [mes: string]: number;
};

type DatosResumen = {
  empresa: DatosCategoria;
  seguro: DatosCategoria;
  hospitalizacion: DatosCategoria;
  casosSociales: DatosCategoria;
  planes: DatosCategoria;
};

export const rendimientoService = {
  /**
   * Obtiene el rendimiento agrupado por empresas
   */
  async getRendimientoPorEmpresas(
    filtros?: FiltrosRendimiento,
  ): Promise<RendimientoResponse> {
    try {
      let query =
        "factura?select=id_empresa,suministros_hospitalarios,servicios_cobrables,medicamentos,honorarios_medicos_y_servicios_auxiliares,empresa(nombre)&tipo_ingreso=eq.EMPRESA&estatus=eq.PROCESADA";

      if (filtros?.fechaDesde) {
        query += `&fecha_emision=gte.${filtros.fechaDesde}`;
      }
      if (filtros?.fechaHasta) {
        query += `&fecha_emision=lte.${filtros.fechaHasta}`;
      }

      const facturas = await supabaseRequest(query);

      const mapaEmpresas = new Map();
      let totales: TotalesRendimiento = {
        numero_total_casos: 0,
        total_suministros: 0,
        total_cobrables: 0,
        total_medicamentos: 0,
        total_honorarios_servicios: 0,
        total_clinica: 0,
        total_general: 0,
      };

      facturas.forEach((factura: any) => {
        const idEmpresa = factura.id_empresa;
        const nombreEmpresa = factura.empresa?.nombre || "Sin empresa";

        if (!mapaEmpresas.has(idEmpresa)) {
          mapaEmpresas.set(idEmpresa, {
            cliente: nombreEmpresa,
            numero_casos: 0,
            suministros: 0,
            cobrables: 0,
            medicamentos: 0,
            honorarios_servicios: 0,
            total_clinica: 0,
            total_general: 0,
          });
        }

        const empresa = mapaEmpresas.get(idEmpresa);
        const suministros = Number(factura.suministros_hospitalarios) || 0;
        const cobrables = Number(factura.servicios_cobrables) || 0;
        const medicamentos = Number(factura.medicamentos) || 0;
        const honorarios =
          Number(factura.honorarios_medicos_y_servicios_auxiliares) || 0;

        const totalClinica = suministros + cobrables + medicamentos;
        const totalGeneral =
          suministros + cobrables + medicamentos + honorarios;

        empresa.numero_casos += 1;
        empresa.suministros += suministros;
        empresa.cobrables += cobrables;
        empresa.medicamentos += medicamentos;
        empresa.honorarios_servicios += honorarios;
        empresa.total_clinica += totalClinica;
        empresa.total_general += totalGeneral;

        totales.numero_total_casos += 1;
        totales.total_suministros += suministros;
        totales.total_cobrables += cobrables;
        totales.total_medicamentos += medicamentos;
        totales.total_honorarios_servicios += honorarios;
        totales.total_clinica += totalClinica;
        totales.total_general += totalGeneral;
      });

      const datos = Array.from(mapaEmpresas.values()).sort((a, b) =>
        a.cliente.localeCompare(b.cliente),
      );

      return { datos, totales };
    } catch (error) {
      console.error("Error obteniendo rendimiento por empresas:", error);
      return { datos: [], totales: this.getTotalesVacios() };
    }
  },

  /**
   * Obtiene el rendimiento agrupado por seguros
   */
  async getRendimientoPorSeguros(
    filtros?: FiltrosRendimiento,
  ): Promise<RendimientoResponse> {
    try {
      let query =
        "factura?select=id_seguro,suministros_hospitalarios,servicios_cobrables,medicamentos,honorarios_medicos_y_servicios_auxiliares,seguro(nombre)&tipo_ingreso=eq.SEGURO&estatus=eq.PROCESADA";

      if (filtros?.fechaDesde) {
        query += `&fecha_emision=gte.${filtros.fechaDesde}`;
      }
      if (filtros?.fechaHasta) {
        query += `&fecha_emision=lte.${filtros.fechaHasta}`;
      }

      const facturas = await supabaseRequest(query);

      const mapaSeguros = new Map();
      let totales: TotalesRendimiento = {
        numero_total_casos: 0,
        total_suministros: 0,
        total_cobrables: 0,
        total_medicamentos: 0,
        total_honorarios_servicios: 0,
        total_clinica: 0,
        total_general: 0,
      };

      facturas.forEach((factura: any) => {
        const idSeguro = factura.id_seguro;
        const nombreSeguro = factura.seguro?.nombre || "Sin seguro";

        if (!mapaSeguros.has(idSeguro)) {
          mapaSeguros.set(idSeguro, {
            cliente: nombreSeguro,
            numero_casos: 0,
            suministros: 0,
            cobrables: 0,
            medicamentos: 0,
            honorarios_servicios: 0,
            total_clinica: 0,
            total_general: 0,
          });
        }

        const seguro = mapaSeguros.get(idSeguro);
        const suministros = Number(factura.suministros_hospitalarios) || 0;
        const cobrables = Number(factura.servicios_cobrables) || 0;
        const medicamentos = Number(factura.medicamentos) || 0;
        const honorarios =
          Number(factura.honorarios_medicos_y_servicios_auxiliares) || 0;

        const totalClinica = suministros + cobrables + medicamentos;
        const totalGeneral =
          suministros + cobrables + medicamentos + honorarios;

        seguro.numero_casos += 1;
        seguro.suministros += suministros;
        seguro.cobrables += cobrables;
        seguro.medicamentos += medicamentos;
        seguro.honorarios_servicios += honorarios;
        seguro.total_clinica += totalClinica;
        seguro.total_general += totalGeneral;

        totales.numero_total_casos += 1;
        totales.total_suministros += suministros;
        totales.total_cobrables += cobrables;
        totales.total_medicamentos += medicamentos;
        totales.total_honorarios_servicios += honorarios;
        totales.total_clinica += totalClinica;
        totales.total_general += totalGeneral;
      });

      const datos = Array.from(mapaSeguros.values()).sort((a, b) =>
        a.cliente.localeCompare(b.cliente),
      );

      return { datos, totales };
    } catch (error) {
      console.error("Error obteniendo rendimiento por seguros:", error);
      return { datos: [], totales: this.getTotalesVacios() };
    }
  },

  /**
   * Obtiene el rendimiento total de PARTICULARES (solo totales)
   */
  async getRendimientoParticulares(
    filtros?: FiltrosRendimiento,
  ): Promise<TotalesRendimiento> {
    try {
      let query =
        "factura?select=suministros_hospitalarios,servicios_cobrables,medicamentos,honorarios_medicos_y_servicios_auxiliares&tipo_ingreso=eq.PARTICULAR&estatus=eq.PROCESADA";

      if (filtros?.fechaDesde) {
        query += `&fecha_emision=gte.${filtros.fechaDesde}`;
      }
      if (filtros?.fechaHasta) {
        query += `&fecha_emision=lte.${filtros.fechaHasta}`;
      }

      const facturas = await supabaseRequest(query);

      let totales: TotalesRendimiento = {
        numero_total_casos: 0,
        total_suministros: 0,
        total_cobrables: 0,
        total_medicamentos: 0,
        total_honorarios_servicios: 0,
        total_clinica: 0,
        total_general: 0,
      };

      facturas.forEach((factura: any) => {
        const suministros = Number(factura.suministros_hospitalarios) || 0;
        const cobrables = Number(factura.servicios_cobrables) || 0;
        const medicamentos = Number(factura.medicamentos) || 0;
        const honorarios =
          Number(factura.honorarios_medicos_y_servicios_auxiliares) || 0;

        const totalClinica = suministros + cobrables + medicamentos;
        const totalGeneral =
          suministros + cobrables + medicamentos + honorarios;

        totales.numero_total_casos += 1;
        totales.total_suministros += suministros;
        totales.total_cobrables += cobrables;
        totales.total_medicamentos += medicamentos;
        totales.total_honorarios_servicios += honorarios;
        totales.total_clinica += totalClinica;
        totales.total_general += totalGeneral;
      });

      return totales;
    } catch (error) {
      console.error("Error obteniendo rendimiento de particulares:", error);
      return this.getTotalesVacios();
    }
  },

  /**
   * Obtiene el rendimiento total de CASOS SOCIALES (solo totales)
   */
  async getRendimientoCasosSociales(
    filtros?: FiltrosRendimiento,
  ): Promise<TotalesRendimiento> {
    try {
      let queryHistorias = "historia?select=id_historia&plan=eq.CASO SOCIAL";
      const historias = await supabaseRequest(queryHistorias);

      if (historias.length === 0) {
        return this.getTotalesVacios();
      }

      const idsHistoria = historias.map((h: any) => h.id_historia).join(",");

      let query = `factura?select=suministros_hospitalarios,servicios_cobrables,medicamentos,honorarios_medicos_y_servicios_auxiliares&id_historia=in.(${idsHistoria})&estatus=eq.PROCESADA`;

      if (filtros?.fechaDesde) {
        query += `&fecha_emision=gte.${filtros.fechaDesde}`;
      }
      if (filtros?.fechaHasta) {
        query += `&fecha_emision=lte.${filtros.fechaHasta}`;
      }

      const facturas = await supabaseRequest(query);

      let totales: TotalesRendimiento = {
        numero_total_casos: 0,
        total_suministros: 0,
        total_cobrables: 0,
        total_medicamentos: 0,
        total_honorarios_servicios: 0,
        total_clinica: 0,
        total_general: 0,
      };

      facturas.forEach((factura: any) => {
        const suministros = Number(factura.suministros_hospitalarios) || 0;
        const cobrables = Number(factura.servicios_cobrables) || 0;
        const medicamentos = Number(factura.medicamentos) || 0;
        const honorarios =
          Number(factura.honorarios_medicos_y_servicios_auxiliares) || 0;

        const totalClinica = suministros + cobrables + medicamentos;
        const totalGeneral =
          suministros + cobrables + medicamentos + honorarios;

        totales.numero_total_casos += 1;
        totales.total_suministros += suministros;
        totales.total_cobrables += cobrables;
        totales.total_medicamentos += medicamentos;
        totales.total_honorarios_servicios += honorarios;
        totales.total_clinica += totalClinica;
        totales.total_general += totalGeneral;
      });

      return totales;
    } catch (error) {
      console.error("Error obteniendo rendimiento de casos sociales:", error);
      return this.getTotalesVacios();
    }
  },

  /**
   * Obtiene el rendimiento de HOSPITALIZACIONES
   * SOLO para facturas con tipo_ingreso = PARTICULAR o EMPRESA
   * Incluye HOSPITALIZACION y HOSPITALIZACION (NEO)
   */
  async getRendimientoHospitalizacion(
    filtros?: FiltrosRendimiento,
  ): Promise<RendimientoResponse> {
    try {
      // Obtener todas las historias con HOSPITALIZACION o HOSPITALIZACION (NEO)
      const queryHistorias =
        'historia?select=id_historia,plan&plan=in.("HOSPITALIZACION","HOSPITALIZACION (NEO)")';
      const historias = await supabaseRequest(queryHistorias);

      if (historias.length === 0) {
        return { datos: [], totales: this.getTotalesVacios() };
      }

      const idsHistoria = historias.map((h: any) => h.id_historia).join(",");

      // IMPORTANTE: Ahora filtramos por tipo_ingreso = PARTICULAR o EMPRESA
      let query = `factura?select=suministros_hospitalarios,servicios_cobrables,medicamentos,honorarios_medicos_y_servicios_auxiliares,id_historia&id_historia=in.(${idsHistoria})&tipo_ingreso=in.(PARTICULAR,EMPRESA)&estatus=eq.PROCESADA`;

      if (filtros?.fechaDesde) {
        query += `&fecha_emision=gte.${filtros.fechaDesde}`;
      }
      if (filtros?.fechaHasta) {
        query += `&fecha_emision=lte.${filtros.fechaHasta}`;
      }

      const facturas = await supabaseRequest(query);

      // Crear mapa de id_historia -> plan
      const mapaPlanPorHistoria = new Map();
      historias.forEach((h: any) => {
        mapaPlanPorHistoria.set(h.id_historia, h.plan);
      });

      // Inicializar datos para cada tipo
      const mapaHospitalizacion = new Map();
      let totales: TotalesRendimiento = {
        numero_total_casos: 0,
        total_suministros: 0,
        total_cobrables: 0,
        total_medicamentos: 0,
        total_honorarios_servicios: 0,
        total_clinica: 0,
        total_general: 0,
      };

      facturas.forEach((factura: any) => {
        const idHistoria = factura.id_historia;
        const plan = mapaPlanPorHistoria.get(idHistoria) || "Sin plan";

        if (!mapaHospitalizacion.has(plan)) {
          mapaHospitalizacion.set(plan, {
            cliente: plan,
            numero_casos: 0,
            suministros: 0,
            cobrables: 0,
            medicamentos: 0,
            honorarios_servicios: 0,
            total_clinica: 0,
            total_general: 0,
          });
        }

        const item = mapaHospitalizacion.get(plan);
        const suministros = Number(factura.suministros_hospitalarios) || 0;
        const cobrables = Number(factura.servicios_cobrables) || 0;
        const medicamentos = Number(factura.medicamentos) || 0;
        const honorarios =
          Number(factura.honorarios_medicos_y_servicios_auxiliares) || 0;

        const totalClinica = suministros + cobrables + medicamentos;
        const totalGeneral =
          suministros + cobrables + medicamentos + honorarios;

        item.numero_casos += 1;
        item.suministros += suministros;
        item.cobrables += cobrables;
        item.medicamentos += medicamentos;
        item.honorarios_servicios += honorarios;
        item.total_clinica += totalClinica;
        item.total_general += totalGeneral;

        totales.numero_total_casos += 1;
        totales.total_suministros += suministros;
        totales.total_cobrables += cobrables;
        totales.total_medicamentos += medicamentos;
        totales.total_honorarios_servicios += honorarios;
        totales.total_clinica += totalClinica;
        totales.total_general += totalGeneral;
      });

      // Ordenar: HOSPITALIZACION primero, luego HOSPITALIZACION (NEO)
      const datos = Array.from(mapaHospitalizacion.values()).sort((a, b) => {
        if (a.cliente === "HOSPITALIZACION") return -1;
        if (b.cliente === "HOSPITALIZACION") return 1;
        return a.cliente.localeCompare(b.cliente);
      });

      return { datos, totales };
    } catch (error) {
      console.error("Error obteniendo rendimiento de hospitalizacion:", error);
      return { datos: [], totales: this.getTotalesVacios() };
    }
  },

  /**
   * Obtiene el rendimiento agrupado por PLANES
   * SOLO para facturas con tipo_ingreso = PARTICULAR o EMPRESA
   * Excluye HOSPITALIZACION, HOSPITALIZACION (NEO) y CASO SOCIAL
   */
  async getRendimientoPorPlanes(
    filtros?: FiltrosRendimiento,
  ): Promise<RendimientoResponse> {
    try {
      const queryHistorias =
        'historia?select=id_historia,plan&plan=not.in.("HOSPITALIZACION","HOSPITALIZACION (NEO)","CASO SOCIAL")';
      const historias = await supabaseRequest(queryHistorias);

      if (historias.length === 0) {
        return { datos: [], totales: this.getTotalesVacios() };
      }

      const idsHistoria = historias.map((h: any) => h.id_historia).join(",");

      let query = `factura?select=suministros_hospitalarios,servicios_cobrables,medicamentos,honorarios_medicos_y_servicios_auxiliares,id_historia&id_historia=in.(${idsHistoria})&tipo_ingreso=in.(PARTICULAR,EMPRESA)&estatus=eq.PROCESADA`;

      if (filtros?.fechaDesde) {
        query += `&fecha_emision=gte.${filtros.fechaDesde}`;
      }
      if (filtros?.fechaHasta) {
        query += `&fecha_emision=lte.${filtros.fechaHasta}`;
      }

      const facturas = await supabaseRequest(query);

      const mapaPlanPorHistoria = new Map();
      historias.forEach((h: any) => {
        mapaPlanPorHistoria.set(h.id_historia, h.plan);
      });

      const mapaPlanes = new Map();
      let totales: TotalesRendimiento = {
        numero_total_casos: 0,
        total_suministros: 0,
        total_cobrables: 0,
        total_medicamentos: 0,
        total_honorarios_servicios: 0,
        total_clinica: 0,
        total_general: 0,
      };

      facturas.forEach((factura: any) => {
        const plan = mapaPlanPorHistoria.get(factura.id_historia) || "Sin plan";

        if (!mapaPlanes.has(plan)) {
          mapaPlanes.set(plan, {
            cliente: plan,
            numero_casos: 0,
            suministros: 0,
            cobrables: 0,
            medicamentos: 0,
            honorarios_servicios: 0,
            total_clinica: 0,
            total_general: 0,
          });
        }

        const planData = mapaPlanes.get(plan);
        const suministros = Number(factura.suministros_hospitalarios) || 0;
        const cobrables = Number(factura.servicios_cobrables) || 0;
        const medicamentos = Number(factura.medicamentos) || 0;
        const honorarios =
          Number(factura.honorarios_medicos_y_servicios_auxiliares) || 0;

        const totalClinica = suministros + cobrables + medicamentos;
        const totalGeneral =
          suministros + cobrables + medicamentos + honorarios;

        planData.numero_casos += 1;
        planData.suministros += suministros;
        planData.cobrables += cobrables;
        planData.medicamentos += medicamentos;
        planData.honorarios_servicios += honorarios;
        planData.total_clinica += totalClinica;
        planData.total_general += totalGeneral;

        totales.numero_total_casos += 1;
        totales.total_suministros += suministros;
        totales.total_cobrables += cobrables;
        totales.total_medicamentos += medicamentos;
        totales.total_honorarios_servicios += honorarios;
        totales.total_clinica += totalClinica;
        totales.total_general += totalGeneral;
      });

      const datos = Array.from(mapaPlanes.values()).sort((a, b) =>
        a.cliente.localeCompare(b.cliente),
      );

      return { datos, totales };
    } catch (error) {
      console.error("Error obteniendo rendimiento por planes:", error);
      return { datos: [], totales: this.getTotalesVacios() };
    }
  },

  /**
   * Obtiene el resumen de casos por mes para cada categoría
   */
  async getResumenCasosPorMes(filtros?: FiltrosRendimiento): Promise<{
    meses: string[];
    mesesKeys: string[];
    datos: {
      empresa: { [mes: string]: number; total: number };
      seguro: { [mes: string]: number; total: number };
      hospitalizacion: { [mes: string]: number; total: number };
      casosSociales: { [mes: string]: number; total: number };
      planes: { [mes: string]: number; total: number };
    };
  }> {
    try {
      let query =
        "factura?select=id_factura,id_historia,tipo_ingreso,fecha_emision,estatus&estatus=eq.PROCESADA";

      if (filtros?.fechaDesde) {
        query += `&fecha_emision=gte.${filtros.fechaDesde}`;
      }
      if (filtros?.fechaHasta) {
        query += `&fecha_emision=lte.${filtros.fechaHasta}`;
      }

      const facturas = await supabaseRequest(query);

      const queryHistorias = "historia?select=id_historia,plan";
      const historias = await supabaseRequest(queryHistorias);

      const mapaPlanPorHistoria = new Map();
      historias.forEach((h: any) => {
        mapaPlanPorHistoria.set(h.id_historia, h.plan);
      });

      const mesesSet = new Set<string>();
      const datosPorCategoria: DatosResumen = {
        empresa: {},
        seguro: {},
        hospitalizacion: {},
        casosSociales: {},
        planes: {},
      };

      facturas.forEach((factura: any) => {
        const fecha = new Date(factura.fecha_emision);
        const mesKey = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}`;
        mesesSet.add(mesKey);

        const tipoIngreso = factura.tipo_ingreso;
        const idHistoria = factura.id_historia;
        const plan = mapaPlanPorHistoria.get(idHistoria);

        let categoria: keyof DatosResumen | "" = "";

        // Lógica de separación:
        // 1. SEGURO va siempre a "seguro" (sin importar el plan que sea)
        // 2. HOSPITALIZACION y HOSPITALIZACION (NEO) van a "hospitalizacion" (solo si NO es seguro)
        // 3. CASO SOCIAL va a "casosSociales" siempre
        // 4. EMPRESA cuyo plan NO sea HOSPITALIZACION, HOSPITALIZACION (NEO) o CASO SOCIAL, va a "empresa"
        // 5. El resto de planes que no sean HOSPITALIZACION, HOSPITALIZACION (NEO) o CASO SOCIAL va a "planes"

        if (tipoIngreso === "SEGURO") {
          categoria = "seguro";
        } else if (
          plan === "HOSPITALIZACION" ||
          plan === "HOSPITALIZACION (NEO)"
        ) {
          categoria = "hospitalizacion";
        } else if (plan === "CASO SOCIAL") {
          categoria = "casosSociales";
        } else if (tipoIngreso === "EMPRESA") {
          categoria = "empresa";
        } else if (
          (tipoIngreso === "PARTICULAR" || tipoIngreso === "EMPRESA") &&
          plan &&
          plan !== "HOSPITALIZACION" &&
          plan !== "HOSPITALIZACION (NEO)" &&
          plan !== "CASO SOCIAL"
        ) {
          categoria = "planes";
        }

        if (!categoria) return;

        if (!datosPorCategoria[categoria][mesKey]) {
          datosPorCategoria[categoria][mesKey] = 0;
        }
        datosPorCategoria[categoria][mesKey] += 1;
      });

      const mesesKeysOrdenados = Array.from(mesesSet).sort();

      const resultado = {
        mesesKeys: mesesKeysOrdenados,
        meses: mesesKeysOrdenados.map((mesKey) => {
          const [, month] = mesKey.split("-");
          return this.getNombreMes(parseInt(month) - 1);
        }),
        datos: {
          empresa: this.calcularTotalesPorCategoria(
            datosPorCategoria.empresa,
            mesesKeysOrdenados,
          ),
          seguro: this.calcularTotalesPorCategoria(
            datosPorCategoria.seguro,
            mesesKeysOrdenados,
          ),
          hospitalizacion: this.calcularTotalesPorCategoria(
            datosPorCategoria.hospitalizacion,
            mesesKeysOrdenados,
          ),
          casosSociales: this.calcularTotalesPorCategoria(
            datosPorCategoria.casosSociales,
            mesesKeysOrdenados,
          ),
          planes: this.calcularTotalesPorCategoria(
            datosPorCategoria.planes,
            mesesKeysOrdenados,
          ),
        },
      };

      return resultado;
    } catch (error) {
      console.error("Error obteniendo resumen de casos por mes:", error);
      return {
        meses: [],
        mesesKeys: [],
        datos: {
          empresa: { total: 0 },
          seguro: { total: 0 },
          hospitalizacion: { total: 0 },
          casosSociales: { total: 0 },
          planes: { total: 0 },
        },
      };
    }
  },

  /**
   * Obtiene el rendimiento de médicos agrupado por médico y tipo de caso
   * Incluye TODOS los casos: HOSPITALIZACION, HOSPITALIZACION (NEO), CASO SOCIAL y PLANES
   * Incluye facturas con tipo_ingreso = PARTICULAR, EMPRESA o SEGURO
   */
  async getRendimientoMedicos(filtros?: FiltrosRendimiento): Promise<
    {
      cedula_medico: string;
      medico: string;
      tipo_caso: string;
      numero_casos: number;
    }[]
  > {
    try {
      let query =
        "factura?select=id_factura,id_historia,tipo_ingreso,fecha_emision,estatus&estatus=eq.PROCESADA";

      if (filtros?.fechaDesde) {
        query += `&fecha_emision=gte.${filtros.fechaDesde}`;
      }
      if (filtros?.fechaHasta) {
        query += `&fecha_emision=lte.${filtros.fechaHasta}`;
      }

      const facturas = await supabaseRequest(query);

      const queryHistorias =
        "historia?select=id_historia,cedula_medico,plan,medico(cedula_medico,nombres,apellidos)";
      const historias = await supabaseRequest(queryHistorias);

      const mapaMedicoPorHistoria = new Map();
      const mapaPlanPorHistoria = new Map();
      const mapaMedicoInfo = new Map();

      historias.forEach((h: any) => {
        mapaMedicoPorHistoria.set(h.id_historia, h.cedula_medico);
        mapaPlanPorHistoria.set(h.id_historia, h.plan);
        if (h.medico) {
          mapaMedicoInfo.set(h.cedula_medico, {
            cedula_medico: h.cedula_medico,
            nombres: h.medico.nombres || "",
            apellidos: h.medico.apellidos || "",
          });
        }
      });

      const conteoPorMedicoYTipo = new Map();

      facturas.forEach((factura: any) => {
        const idHistoria = factura.id_historia;
        const cedulaMedico = mapaMedicoPorHistoria.get(idHistoria);
        const plan = mapaPlanPorHistoria.get(idHistoria);
        const tipoIngreso = factura.tipo_ingreso;

        if (!cedulaMedico) return;

        // Determinar el tipo de caso según el tipo de ingreso y el plan
        let tipoCaso = "";

        // PRIMERO verificamos si es SEGURO (sin importar el plan)
        if (tipoIngreso === "SEGURO") {
          if (plan) {
            tipoCaso = `SEGURO - ${plan}`;
          } else {
            // Si no tiene plan, se ignora
            return;
          }
        }
        // Para PARTICULARES y EMPRESAS, usamos el plan directamente
        else if (plan === "HOSPITALIZACION") {
          tipoCaso = "HOSPITALIZACION";
        } else if (plan === "HOSPITALIZACION (NEO)") {
          tipoCaso = "HOSPITALIZACION (NEO)";
        } else if (plan === "CASO SOCIAL") {
          tipoCaso = "CASO SOCIAL";
        } else if (plan) {
          tipoCaso = plan;
        } else {
          // Si no tiene plan, se ignora
          return;
        }

        const key = `${cedulaMedico}|${tipoCaso}`;

        if (!conteoPorMedicoYTipo.has(key)) {
          const medicoInfo = mapaMedicoInfo.get(cedulaMedico) || {
            nombres: "Médico",
            apellidos: "sin nombre",
          };
          conteoPorMedicoYTipo.set(key, {
            cedula_medico: cedulaMedico,
            medico: `${medicoInfo.nombres} ${medicoInfo.apellidos}`.trim(),
            tipo_caso: tipoCaso,
            numero_casos: 0,
          });
        }

        conteoPorMedicoYTipo.get(key).numero_casos += 1;
      });

      const resultados = Array.from(conteoPorMedicoYTipo.values());

      // Ordenar: primero por médico (alfabético), luego por tipo de caso
      // Con prioridad: HOSPITALIZACION, HOSPITALIZACION (NEO), CASO SOCIAL, PLANES, SEGUROS
      const prioridadTipo: { [key: string]: number } = {
        HOSPITALIZACION: 1,
        "HOSPITALIZACION (NEO)": 2,
        "CASO SOCIAL": 3,
      };

      resultados.sort((a, b) => {
        // Primero por médico
        const medicoCompare = a.medico.localeCompare(b.medico);
        if (medicoCompare !== 0) return medicoCompare;

        // Luego por prioridad de tipo de caso
        const prioridadA =
          prioridadTipo[a.tipo_caso] ??
          (a.tipo_caso.startsWith("SEGURO - ") ? 5 : 4);
        const prioridadB =
          prioridadTipo[b.tipo_caso] ??
          (b.tipo_caso.startsWith("SEGURO - ") ? 5 : 4);

        if (prioridadA !== prioridadB) return prioridadA - prioridadB;

        // Si ambos son planes o seguros, ordenar alfabéticamente
        return a.tipo_caso.localeCompare(b.tipo_caso);
      });

      return resultados;
    } catch (error) {
      console.error("Error obteniendo rendimiento de médicos:", error);
      return [];
    }
  },

  /**
   * Calcula los totales por categoría para cada mes
   */
  calcularTotalesPorCategoria(
    datos: DatosCategoria,
    mesesOrdenados: string[],
  ): DatosCategoria & { total: number } {
    const resultado: DatosCategoria & { total: number } = { total: 0 };

    mesesOrdenados.forEach((mes) => {
      resultado[mes] = datos[mes] || 0;
      resultado.total += resultado[mes];
    });

    return resultado;
  },

  /**
   * Obtiene el nombre del mes en español
   */
  getNombreMes(mes: number): string {
    const nombresMeses = [
      "ENERO",
      "FEBRERO",
      "MARZO",
      "ABRIL",
      "MAYO",
      "JUNIO",
      "JULIO",
      "AGOSTO",
      "SEPTIEMBRE",
      "OCTUBRE",
      "NOVIEMBRE",
      "DICIEMBRE",
    ];
    return nombresMeses[mes];
  },

  /**
   * Helper para obtener totales vacíos
   */
  getTotalesVacios(): TotalesRendimiento {
    return {
      numero_total_casos: 0,
      total_suministros: 0,
      total_cobrables: 0,
      total_medicamentos: 0,
      total_honorarios_servicios: 0,
      total_clinica: 0,
      total_general: 0,
    };
  },

  /**
   * Formatea un número a formato de moneda
   */
  formatearMoneda(valor: number): string {
    return valor.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  },
};
