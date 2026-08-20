-- * Función para verificar el sequence
CREATE OR REPLACE FUNCTION get_sequence_value(seq_name text)
RETURNS bigint AS $$
DECLARE
  val bigint;
BEGIN
  EXECUTE format('SELECT last_value FROM %I', seq_name) INTO val;
  RETURN val;
END;
$$ LANGUAGE plpgsql;