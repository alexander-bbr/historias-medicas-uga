import styles from "./Barras.module.css";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LabelList,
} from "recharts";

interface GraficaBarrasProps {
  datos: {
    empresa: { [mes: string]: number; total: number };
    seguro: { [mes: string]: number; total: number };
    hospitalizacion: { [mes: string]: number; total: number };
    casosSociales: { [mes: string]: number; total: number };
    planes: { [mes: string]: number; total: number };
  };
  meses: string[];
  mesesKeys: string[];
}

const CATEGORIAS = [
  { key: "empresa", label: "EMPRESAS", color: "#f8e948" },
  { key: "seguro", label: "SEGUROS", color: "#858382" },
  { key: "hospitalizacion", label: "HOSPITALIZACION", color: "#e56e2e" },
  { key: "casosSociales", label: "CASOS SOCIALES", color: "#5fb438" },
  { key: "planes", label: "PLANES", color: "#4072b3" },
];

export const Barras = ({ datos, meses, mesesKeys }: GraficaBarrasProps) => {
  // Preparar datos para la gráfica de barras agrupadas (por mes)
  const dataBar = mesesKeys.map((mesKey, index) => {
    const mesNombre = meses[index] || mesKey;
    const item: any = { name: mesNombre };
    CATEGORIAS.forEach((cat) => {
      item[cat.label] = datos[cat.key as keyof typeof datos][mesKey] || 0;
    });
    return item;
  });

  // Verificar si hay datos
  const tieneDatos = dataBar.some((item) =>
    CATEGORIAS.some((cat) => item[cat.label] > 0),
  );

  // Si no hay datos, mostrar mensaje
  if (!tieneDatos || dataBar.length === 0) {
    return (
      <div style={{ textAlign: "center", padding: "40px", color: "#7f8c8d" }}>
        <p>No hay datos disponibles para mostrar en la gráfica de barras</p>
      </div>
    );
  }

  // Custom Tooltip para la gráfica de barras
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div
          style={{
            backgroundColor: "white",
            padding: "10px",
            border: "1px solid #ccc",
            borderRadius: "4px",
          }}
        >
          <p style={{ fontWeight: "bold", margin: "0 0 5px 0" }}>{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ margin: "2px 0", color: entry.color }}>
              {entry.name}: {entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <section className={styles.barrasChartContainer}>
      <h3>Distribución de Casos a través del Tiempo</h3>

      <ResponsiveContainer width="100%" height="90%">
        <BarChart
          data={dataBar}
          margin={{
            top: 30,
            right: 30,
            left: 20,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{
              paddingTop: "30px",
              paddingBottom: "10px",
              fontSize: "13px",
              fontWeight: "500",
            }}
            iconSize={12} // Tamaño del cuadrito de color
            iconType="square"
          />
          {CATEGORIAS.map((cat) => (
            <Bar key={cat.key} dataKey={cat.label} fill={cat.color}>
              <LabelList
                dataKey={cat.label}
                position="top"
                style={{
                  fontSize: "12px",
                  fontWeight: "600",
                  fill: "#1e1e1f",
                }}
              />
            </Bar>
          ))}
        </BarChart>
      </ResponsiveContainer>
    </section>
  );
};
