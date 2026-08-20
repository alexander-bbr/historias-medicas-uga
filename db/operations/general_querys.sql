/*
  * Querys a ejecutar de ser necesario
*/


-- * Establecer la secuencia de las Historias Médicas
-- Ejemplo: si colocas 1000 en esta query, la próxima historia médica será la 1001.
SELECT setval('public.historia_id_historia_seq', 11689, true);