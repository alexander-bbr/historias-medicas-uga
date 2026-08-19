-- * Establecer la historia médica en la que vamos
-- Ejemplo: si colocas 1000 en esta query, la próxima historia médica será 1001.
SELECT setval('public.historia_id_historia_seq', 11689, true);