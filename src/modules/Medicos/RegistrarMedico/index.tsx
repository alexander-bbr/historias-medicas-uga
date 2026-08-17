import { useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./RegistrarMedico.module.css";
import {
  crearMedico,
  verificarMedicoExistente,
} from "../../../services/Medicos/registrarMedicoService";
import { EncabezadoModulo } from "../../../components/EncabezadoModulo";

export const RegistrarMedico = () => {
  const navigate = useNavigate();
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    cedula_medico: "",
    nombres: "",
    apellidos: "",
    telefono: "",
    especialidad: "",
    estado_medico: "activo" as "activo" | "inactivo",
  });

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
    if (error) setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validar campos obligatorios
    if (!formData.cedula_medico || !formData.nombres || !formData.apellidos) {
      setError("Cédula, Nombres y Apellidos son obligatorios");
      return;
    }

    setCargando(true);
    setError(null);

    try {
      // Verificar si el médico ya existe
      const existe = await verificarMedicoExistente(formData.cedula_medico);
      if (existe) {
        setError(`El médico con cédula "${formData.cedula_medico}" ya existe`);
        setCargando(false);
        return;
      }

      await crearMedico(formData);

      alert("¡Médico registrado exitosamente!");
      navigate("/medicos");
    } catch (err: any) {
      console.error("Error al registrar médico:", err);
      setError(err.message || "Error al registrar el médico");
    } finally {
      setCargando(false);
    }
  };

  return (
    <section>
      <form onSubmit={handleSubmit} className={`${styles.form} content`}>
        {error && (
          <div className={styles.errorMessage}>
            <p>{error}</p>
          </div>
        )}

        <h2 className={styles.formTitle}>Registrar Médico</h2>

        <div className={styles.doctorInputsWrapper}>
          <div className={styles.inputWrapper}>
            <label htmlFor="cedula_medico">
              Cédula<span className={styles.requireSymbol}>*</span>
            </label>
            <input
              id="cedula_medico"
              type="text"
              value={formData.cedula_medico}
              onChange={handleInputChange}
              disabled={cargando}
              required
            />
          </div>

          <div className={styles.inputWrapper}>
            <label htmlFor="nombres">
              Nombres<span className={styles.requireSymbol}>*</span>
            </label>
            <input
              id="nombres"
              type="text"
              value={formData.nombres}
              onChange={handleInputChange}
              disabled={cargando}
              required
            />
          </div>

          <div className={styles.inputWrapper}>
            <label htmlFor="apellidos">
              Apellidos<span className={styles.requireSymbol}>*</span>
            </label>
            <input
              id="apellidos"
              type="text"
              value={formData.apellidos}
              onChange={handleInputChange}
              disabled={cargando}
              required
            />
          </div>

          <div className={styles.inputWrapper}>
            <label htmlFor="telefono">Teléfono</label>
            <input
              id="telefono"
              type="text"
              value={formData.telefono}
              onChange={handleInputChange}
              disabled={cargando}
            />
          </div>

          <div className={styles.inputWrapper}>
            <label htmlFor="especialidad">Especialidad</label>
            <input
              id="especialidad"
              type="text"
              value={formData.especialidad}
              onChange={handleInputChange}
              disabled={cargando}
            />
          </div>

          <div className={styles.inputWrapper}>
            <label htmlFor="estado_medico">Estado</label>
            <select
              id="estado_medico"
              value={formData.estado_medico}
              onChange={handleInputChange}
              disabled={cargando}
            >
              <option value="activo">Activo</option>
              <option value="inactivo">Inactivo</option>
            </select>
          </div>
        </div>

        <div className={styles.buttonWrapper}>
          <button
            type="submit"
            className={styles.saveButton}
            disabled={cargando}
          >
            {cargando ? "Registrando..." : "Registrar"}
          </button>
          <button
            type="button"
            className={styles.cancelButton}
            onClick={() => navigate("/medicos")}
            disabled={cargando}
          >
            Cancelar
          </button>
        </div>
      </form>
    </section>
  );
};
