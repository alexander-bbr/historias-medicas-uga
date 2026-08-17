import styles from "./Torta.module.css";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

interface TortaProps {
  datos: {
    empresa: { [mes: string]: number; total: number };
    seguro: { [mes: string]: number; total: number };
    hospitalizacion: { [mes: string]: number; total: number };
    casosSociales: { [mes: string]: number; total: number };
    planes: { [mes: string]: number; total: number };
  };
}

const CATEGORIAS = [
  { key: "empresa", label: "EMPRESAS", color: "#f8e948" },
  { key: "seguro", label: "SEGUROS", color: "#858382" },
  { key: "hospitalizacion", label: "HOSPITALIZACION", color: "#e56e2e" },
  { key: "casosSociales", label: "CASOS SOCIALES", color: "#5fb438" },
  { key: "planes", label: "PLANES", color: "#4072b3" },
];

export const Torta = ({ datos }: TortaProps) => {
  // Preparar datos para la gráfica de torta (totales por categoría)
  // Incluir TODAS las categorías aunque tengan valor 0
  const dataPie = CATEGORIAS.map((cat) => ({
    name: cat.label,
    value: datos[cat.key as keyof typeof datos].total || 0,
    color: cat.color,
  }));

  // Verificar si todos los valores son 0
  const totalGeneral = dataPie.reduce((sum, item) => sum + item.value, 0);

  // Si no hay datos (todos los valores son 0), mostrar mensaje
  if (totalGeneral === 0) {
    return (
      <div style={{ textAlign: "center", padding: "40px", color: "#7f8c8d" }}>
        <p>No hay datos disponibles para mostrar en la gráfica de torta</p>
      </div>
    );
  }

  return (
    <section className={styles.tortaChartContainer}>
      <h3>Distribución de Casos por Categoría</h3>

      <ResponsiveContainer width="100%" height="80%">
        <PieChart className={styles.tortaChart}>
          <Pie
            data={dataPie}
            cx="50%"
            cy="50%"
            labelLine={true}
            label={({ name, percent, value }) => {
              // Mostrar la Categoría, Porcentaje y Valor Numérico
              // Usamos percent ?? 0 para asegurar que nunca sea undefined
              const percentage = ((percent ?? 0) * 100).toFixed(0);
              return `${name}: ${percentage}% (${value} casos)`;
            }}
            outerRadius={150}
            fill="#8884d8"
            dataKey="value"
          >
            {dataPie.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip formatter={(value) => (value === 0 ? "0 casos" : value)} />
          <Legend
            wrapperStyle={{
              paddingTop: "30px",
              fontSize: "13px",
              fontWeight: "500",
            }}
            iconSize={12}
            iconType="square"
          />
        </PieChart>
      </ResponsiveContainer>
    </section>
  );
};
