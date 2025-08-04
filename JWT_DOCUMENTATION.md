# 🔐 Sistema de Autenticación JWT + Refresh Token

Este proyecto incluye un sistema completo de autenticación con JWT y refresh tokens implementado de forma segura.

## 🚀 Características

- ✅ **JWT Access Tokens** (15 minutos de duración)
- ✅ **Refresh Tokens** (7 días de duración)
- ✅ **Almacenamiento seguro** en cookies HttpOnly
- ✅ **Validación en base de datos** de refresh tokens
- ✅ **Middleware de protección** de rutas
- ✅ **Hook personalizado** para manejo de autenticación
- ✅ **Logout seguro** con limpieza de tokens

## 📁 Estructura del Sistema

```
src/
├── lib/
│   └── jwt.ts                 # Utilidades JWT
├── hooks/
│   └── useAuth.ts            # Hook de autenticación
├── app/api/
│   ├── auth/
│   │   ├── login/route.ts    # Endpoint de login
│   │   └── me/route.ts       # Verificar usuario actual
│   ├── refresh-token/route.ts # Renovar access token
│   └── logout/route.ts       # Cerrar sesión
├── middleware.ts             # Protección de rutas
└── .env.example             # Variables de entorno
```

## 🔧 Configuración

1. **Variables de entorno** (copia `.env.example` a `.env`):
```bash
JWT_SECRET="tu-jwt-secreto-super-seguro-de-al-menos-32-caracteres"
REFRESH_SECRET="tu-refresh-secreto-diferente-de-al-menos-32-caracteres"
DATABASE_URL="postgresql://..."
NODE_ENV="development"
```

2. **Aplicar migraciones**:
```bash
npx prisma migrate dev
```

## 🛡️ Seguridad Implementada

### Access Tokens
- **Duración**: 15 minutos
- **Almacenamiento**: Cookie HttpOnly
- **Uso**: Autenticación en cada request

### Refresh Tokens
- **Duración**: 7 días
- **Almacenamiento**: Cookie HttpOnly + Base de datos
- **Uso**: Renovar access tokens expirados
- **Seguridad**: Validación contra BD para prevenir reutilización

### Cookies Seguras
```typescript
{
  httpOnly: true,           // No accesible desde JavaScript
  secure: true,             // Solo HTTPS en producción
  sameSite: 'lax',         // Protección CSRF
  path: '/',               // Disponible en toda la app
}
```

## 📚 API Endpoints

### 🔐 Autenticación

### POST `/api/auth/login`
```json
{
  "email": "usuario@ejemplo.com",
  "password": "contraseña123"
}
```
**Respuesta exitosa**: Sets cookies y retorna información del usuario.

### GET `/api/auth/me`
Retorna información del usuario autenticado actual.

### POST `/api/refresh-token`
Renueva el access token usando el refresh token.

### POST `/api/logout`
Cierra sesión y limpia todos los tokens.

### 🎫 Códigos de Invitación (Admin)

### POST `/api/admin/invitation-codes`
```json
{
  "quantity": 5
}
```
**Genera códigos de invitación** (1-50 códigos por request). Requiere autenticación.

### GET `/api/admin/invitation-codes`
**Retorna lista completa** de códigos con estadísticas:
```json
{
  "codes": [...],
  "stats": {
    "total": 10,
    "used": 3,
    "available": 7
  }
}
```

### DELETE `/api/admin/invitation-codes/[id]`
**Elimina un código específico** (solo si no ha sido usado).

## 🎣 Hook useAuth

```typescript
import { useAuth } from '@/hooks/useAuth'

function MiComponente() {
  const { user, loading, login, logout } = useAuth()
  
  if (loading) return <div>Cargando...</div>
  
  if (!user) {
    return <button onClick={() => login(email, password)}>Login</button>
  }
  
  return (
    <div>
      <p>Bienvenido, {user.email}</p>
      <button onClick={logout}>Cerrar Sesión</button>
    </div>
  )
}
```

## 🛡️ Protección de Rutas

El middleware automáticamente protege las rutas definidas en `src/middleware.ts`:

```typescript
const protectedPaths = ['/dashboard', '/admin']
```

Si un usuario no autenticado intenta acceder, será redirigido a `/login`.

## 🎫 Administración de Códigos de Invitación

El sistema incluye una interfaz completa para generar y gestionar códigos de invitación:

### 📍 **Acceso**
- **URL**: `/admin/codes`
- **Acceso directo**: Botón ⚙️ en el dashboard
- **Protegido**: Solo usuarios autenticados

### ✨ **Funcionalidades**
- **Generar códigos**: 1-50 códigos por vez
- **Ver estadísticas**: Total, usados, disponibles
- **Copiar códigos**: Un click al portapapeles
- **Eliminar códigos**: Solo códigos no usados
- **Estados visuales**: Badges colored por estado

### 🎯 **Formato de Códigos**
- **Longitud**: 8 caracteres
- **Caracteres**: A-Z, 0-9
- **Ejemplo**: `ABC123XY`, `7GH4K2M9`
- **Únicos**: Sin duplicados garantizados

### 🔄 **Flujo de Uso**
1. **Admin genera código** en `/admin/codes`
2. **Comparte código** con nuevo usuario
3. **Usuario se registra** usando el código
4. **Código se marca automáticamente** como "usado"
5. **Admin ve estadísticas** actualizadas en tiempo real

### 🛠️ **Script de Bootstrap**

Para generar los primeros códigos antes de tener acceso al admin:

```bash
# Generar 1 código
npm run generate-codes

# Generar múltiples códigos (1-50)
npm run generate-codes 5

# Directamente con node
node scripts/generate-codes.mjs 3
```

**Ejemplo de salida:**
```
🎫 Generando 3 código(s) de invitación...
✅ Código generado: ABC123XY
✅ Código generado: DEF456ZW
✅ Código generado: GHI789UV
🎉 ¡3 código(s) generado(s) exitosamente!
```

## 🔄 Flujo de Autenticación

1. **Login**: Usuario ingresa credenciales
2. **Tokens**: Se generan access + refresh tokens
3. **Almacenamiento**: Tokens se guardan en cookies HttpOnly
4. **Requests**: Access token se envía automáticamente
5. **Expiración**: Cuando expira, se usa refresh token
6. **Renovación**: Se genera nuevo access token
7. **Logout**: Se limpian todos los tokens

## 🚨 Consideraciones de Seguridad

- ⚠️ **Cambia los secretos JWT** en producción
- ⚠️ **Usa HTTPS** en producción
- ⚠️ **Rotación de secrets** periódicamente
- ⚠️ **Monitoreo** de intentos de login fallidos
- ⚠️ **Rate limiting** en endpoints de auth

## ⚡ Edge Runtime Compatibility

El middleware utiliza **Web Crypto API** para ser compatible con **Edge Runtime** de Next.js:

- **API Routes**: Usan `jsonwebtoken` (Node.js runtime)
- **Middleware**: Usa `verifyAccessTokenEdge` (Web Crypto API)
- **Mismo nivel de seguridad**: HMAC-SHA256 en ambos casos

## 🧪 Testing

Para probar el sistema:

1. Registra un usuario
2. Haz login → Verifica cookies en DevTools
3. Accede a `/dashboard` → Debe funcionar
4. Espera 15 min → Access token expira
5. Recarga página → Se renueva automáticamente
6. Haz logout → Verifica limpieza de cookies

## 🤝 Uso en Componentes

```typescript
// Verificar si está autenticado
const { user } = useAuth()
if (!user) return <LoginForm />

// Login programático
const handleLogin = async () => {
  const result = await login(email, password)
  if (result.success) {
    router.push('/dashboard')
  } else {
    setError(result.error)
  }
}

// Logout
const handleLogout = () => logout()
```

¡Tu sistema JWT está listo y es súper seguro! 🎉
