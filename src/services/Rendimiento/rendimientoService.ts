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

      // Agregar filtros de fecha si existen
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
      // Primero obtenemos los id_historia con plan = CASO SOCIAL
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
   * Obtiene el rendimiento total de HOSPITALIZACION (solo totales)
   */
  async getRendimientoHospitalizacion(
    filtros?: FiltrosRendimiento,
  ): Promise<TotalesRendimiento> {
    try {
      const queryHistorias =
        "historia?select=id_historia&plan=eq.HOSPITALIZACION";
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
      console.error("Error obteniendo rendimiento de hospitalizacion:", error);
      return this.getTotalesVacios();
    }
  },

  /**
   * Obtiene el rendimiento total de MATERNIDAD (solo totales)
   */
  async getRendimientoMaternidad(
    filtros?: FiltrosRendimiento,
  ): Promise<TotalesRendimiento> {
    try {
      const queryHistorias = "historia?select=id_historia&plan=eq.MATERNIDAD";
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
      console.error("Error obteniendo rendimiento de maternidad:", error);
      return this.getTotalesVacios();
    }
  },

  /**
   * Obtiene el rendimiento agrupado por PLANES (excluyendo HOSPITALIZACION, CASO SOCIAL y MATERNIDAD)
   */
  async getRendimientoPorPlanes(
    filtros?: FiltrosRendimiento,
  ): Promise<RendimientoResponse> {
    try {
      const queryHistorias =
        "historia?select=id_historia,plan&plan=not.in.(HOSPITALIZACION,CASO SOCIAL,MATERNIDAD)";
      const historias = await supabaseRequest(queryHistorias);

      if (historias.length === 0) {
        return { datos: [], totales: this.getTotalesVacios() };
      }

      const idsHistoria = historias.map((h: any) => h.id_historia).join(",");

      let query = `factura?select=suministros_hospitalarios,servicios_cobrables,medicamentos,honorarios_medicos_y_servicios_auxiliares,id_historia&id_historia=in.(${idsHistoria})&estatus=eq.PROCESADA`;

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
