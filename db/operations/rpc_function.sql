-- Eliminar la función si existe
DROP FUNCTION IF EXISTS reset_sequence(text, integer);

-- Crear la función correctamente
CREATE OR REPLACE FUNCTION reset_sequence(seq_name text, next_val integer)
RETURNS void AS $$
DECLARE
  current_val integer;
BEGIN
  -- Obtener el valor actual del sequence
  EXECUTE format('SELECT last_value FROM %I', seq_name) INTO current_val;
  RAISE NOTICE 'Valor actual del sequence: %', current_val;
  
  -- Resetear el sequence al valor deseado
  EXECUTE format('SELECT setval(%L, %s, false)', seq_name, next_val);
  
  -- Verificar que se haya reseteado
  EXECUTE format('SELECT last_value FROM %I', seq_name) INTO current_val;
  RAISE NOTICE 'Nuevo valor del sequence: %', current_val;
END;
$$ LANGUAGE plpgsql;