-- * Establecer la historia médica en la que vamos
-- Si colocaste 1000, la proxima historia médica que coloques será 1001.
SELECT setval('public.historia_id_historia_seq', 11689, true);