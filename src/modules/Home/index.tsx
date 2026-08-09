import styles from "./Home.module.css";
import placeholderImage from "../../assets/images//placeholder-image-2.png";

export const Home = () => {
  return (
    <section className={`${styles.home} content`}>
      <header className={styles.homeHeader}>
        <h2 className={styles.homeTitle}>Historias Médicas</h2>
        <p className={styles.homeTitleAside}>
          Plataforma de Gestión Administrativa
        </p>
      </header>

      <section className={styles.homeBody}>
        <p className={styles.bodyDescription}>
          <strong>Gestión integral</strong> de historias médicas con análisis de
          rendimiento por categorías. Visualiza ingresos generados por planes de
          <strong> Maternidad</strong>, <strong>Cirugía General</strong>,{" "}
          <strong>Oftalmología</strong> y más, todo en un solo panel.
        </p>
        <img
          className={styles.bodyImagePlaceholder}
          src={placeholderImage}
          alt="Imagen placeholder"
        />
      </section>
    </section>
  );
};
