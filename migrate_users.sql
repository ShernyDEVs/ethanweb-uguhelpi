-- Script para migrar usuarios de email a username
-- Primero, actualizar los usuarios existentes que tienen email pero no username

-- Actualizar usuarios existentes: usar el email como username temporal si no tienen username
UPDATE "User" 
SET username = email 
WHERE username IS NULL AND email IS NOT NULL;

-- Si hay usuarios sin email ni username, crear un username único
UPDATE "User" 
SET username = 'user_' || id::text 
WHERE username IS NULL;

-- Ahora hacer que email sea opcional y username sea requerido (esto se hará en el esquema de Prisma)
