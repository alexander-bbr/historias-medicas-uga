-- Políticas públicas temporales para que funcione el CRUD


-- Para la tabla medico
CREATE POLICY "Acceso público total medico" ON medico
FOR ALL USING (true);

-- Para la tabla paciente
CREATE POLICY "Acceso público total paciente" ON paciente
FOR ALL USING (true);

-- Para la tabla historia
CREATE POLICY "Acceso público total historia" ON historia
FOR ALL USING (true);

-- Para la tabla empresa
CREATE POLICY "Acceso público total empresa" ON empresa
FOR ALL USING (true);

-- Para la tabla seguro
CREATE POLICY "Acceso público total seguro" ON seguro
FOR ALL USING (true);

-- Para la tabla factura
CREATE POLICY "Acceso público total factura" ON factura
FOR ALL USING (true);

-- Habilitar RLS (si no está habilitado)
ALTER TABLE usuario ENABLE ROW LEVEL SECURITY;
ALTER TABLE permiso ENABLE ROW LEVEL SECURITY;
ALTER TABLE usuario_permiso ENABLE ROW LEVEL SECURITY;

-- Crear políticas para permitir lecturas
CREATE POLICY "Permitir lecturas de usuario" ON usuario
    FOR SELECT USING (true);

CREATE POLICY "Permitir lecturas de permiso" ON permiso
    FOR SELECT USING (true);

CREATE POLICY "Permitir lecturas de usuario_permiso" ON usuario_permiso
    FOR SELECT USING (true);

-- Para desarrollo, también permitir INSERTS y UPDATES
CREATE POLICY "Permitir todo en usuario" ON usuario
    FOR ALL USING (true);

CREATE POLICY "Permitir todo en permiso" ON permiso
    FOR ALL USING (true);

CREATE POLICY "Permitir todo en usuario_permiso" ON usuario_permiso
    FOR ALL USING (true);