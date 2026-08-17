import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import styles from "./EditarMedico.module.css";
import {
  obtenerMedicoPorCedula,
  actualizarMedico,
} from "../../../services/Medicos/registrarMedicoService";
import { EncabezadoModulo } from "../../../components/EncabezadoModulo";

export const EditarMedico = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Obtener la cédula de la URL
  const searchParams = new URLSearchParams(location.search);
  const cedulaMedico = searchParams.get("cedula");

  const [cargando, setCargando] = useState(false);
  const [cargandoDatos, setCargandoDatos] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    cedula_medico: "",
    nombres: "",
    apellidos: "",
    telefono: "",
    especialidad: "",
    estado_medico: "activo" as "activo" | "inactivo",
  });

  // Cargar datos del médico
  useEffect(() => {
    const cargarMedico = async () => {
      if (!cedulaMedico) {
        setErrorCarga("No se especificó la cédula del médico");
        setCargandoDatos(false);
        return;
      }

      try {
        setCargandoDatos(true);
        const medico = await obtenerMedicoPorCedula(cedulaMedico);

        if (!medico) {
          setErrorCarga("Médico no encontrado");
          setCargandoDatos(false);
          return;
        }

        setFormData({
          cedula_medico: medico.cedula_medico,
          nombres: medico.nombres || "",
          apellidos: medico.apellidos || "",
          telefono: medico.telefono || "",
          especialidad: medico.especialidad || "",
          estado_medico: medico.estado_medico || "activo",
        });

        setErrorCarga(null);
      } catch (error) {
        console.error("Error cargando médico:", error);
        setErrorCarga("Error al cargar los datos del médico");
      } finally {
        setCargandoDatos(false);
      }
    };

    cargarMedico();
  }, [cedulaMedico]);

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
    if (!formData.nombres || !formData.apellidos) {
      setError("Nombres y Apellidos son obligatorios");
      return;
    }

    setCargando(true);
    setError(null);

    try {
      const { cedula_medico, ...datosActualizar } = formData;
      await actualizarMedico(cedula_medico, datosActualizar);

      alert("¡Médico actualizado exitosamente!");
      navigate("/medicos");
    } catch (err: any) {
      console.error("Error al actualizar médico:", err);
      setError(err.message || "Error al actualizar el médico");
    } finally {
      setCargando(false);
    }
  };

  // Renderizado en estado de Cargando
  if (cargandoDatos) {
    return (
      <section className={`${styles.formContainer} content`}>
        <div className={styles.loading}>Cargando datos del médico...</div>
      </section>
    );
  }

  // Renderizado en estado de Error
  if (errorCarga) {
    return (
      <section className={`${styles.formContainer} content`}>
        <div className={styles.errorMessage}>
          <p>{errorCarga}</p>
          <button
            className={styles.cancelButton}
            onClick={() => navigate("/medicos")}
          >
            Volver a Médicos
          </button>
        </div>
      </section>
    );
  }

  /* === RENDERIZADO === */
  return (
    <form className={`${styles.form} content`} onSubmit={handleSubmit}>
      {error && (
        <div className={styles.errorMessage}>
          <p>{error}</p>
        </div>
      )}
      <h2 className={styles.formTitle}>Editar Médico</h2>

      <div className={styles.doctorInputsWrapper}>
        <div className={styles.inputWrapper}>
          <label htmlFor="cedula_medico">Cédula</label>
          <input
            id="cedula_medico"
            type="text"
            value={formData.cedula_medico}
            disabled
            className={styles.disabledInput}
          />
          <div className={styles.warning}>
            <p>⚠️ El Nro. de Cédula no puede editarse</p>
          </div>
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
        <button type="submit" className={styles.saveButton} disabled={cargando}>
          {cargando ? "Actualizando..." : "Actualizar"}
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
  );
};
