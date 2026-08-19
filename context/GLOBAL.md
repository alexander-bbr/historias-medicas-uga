# Historias Médicas (UGA)

## Descripción general del Proyecto

Es una aplicación que permite el registro de las facturas de las historias médicas de los pacientes, donde se anota la cantidad de dinero que ingresó por cada categoría: suministros médicos, medicamentos, etc. Con la finalidad de visualizar la data en el Análisis de Rendimiento.

## Stack

- React en su última versión.
- TypeScrit.
- Estilos en CSS modules.
- Vite (no se puede utilizar Next.js).

## Limitaciones

- No se pueden usar interfaces en el tipado de TypeScript, solo type

- Las rutas de React Router tienen que estar en src/config/AppRoutes.tsx

## Colores y estilos

- La paleta base de colores debe respetar los colores de la clínica (establecidas en index.css como variables).

- La App debe ser minimalista y profesional.

## Conexión con la Base de Datos

El proyecto tiene que estar conectado a la Base de Datos en Supabase. En el archivo .env están las credenciales.

Las peticiones deben realizarse por medio de peticiones HTTP con fetch. No se pueden descargar ni utilizar dependencias de Supabase.
