import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'tu-secreto-super-seguro-aqui'
const REFRESH_SECRET = process.env.REFRESH_SECRET || 'tu-refresh-secreto-super-seguro-aqui'

interface AccessTokenPayload {
  id: number
  username: string
}

interface RefreshTokenPayload {
  id: number
}

// Funciones para uso en API Routes (Node.js runtime)
export function generateAccessToken(payload: AccessTokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, { 
    expiresIn: '15m' // 15 minutos
  })
}

export function generateRefreshToken(payload: RefreshTokenPayload): string {
  return jwt.sign(payload, REFRESH_SECRET, { 
    expiresIn: '7d' // 7 días
  })
}

export function verifyAccessToken(token: string): AccessTokenPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as AccessTokenPayload
    return decoded
  } catch (error) {
    console.error('Error verificando access token:', error)
    return null
  }
}

export function verifyRefreshToken(token: string): RefreshTokenPayload | null {
  try {
    const decoded = jwt.verify(token, REFRESH_SECRET) as RefreshTokenPayload
    return decoded
  } catch (error) {
    console.error('Error verificando refresh token:', error)
    return null
  }
}

// Funciones compatibles con Edge Runtime para middleware
export async function verifyAccessTokenEdge(token: string): Promise<AccessTokenPayload | null> {
  try {
    // Usar Web Crypto API para Edge Runtime
    const secret = new TextEncoder().encode(JWT_SECRET)
    const key = await crypto.subtle.importKey(
      'raw',
      secret,
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    )

    // Dividir el JWT en sus partes
    const parts = token.split('.')
    if (parts.length !== 3) return null

    const [header, payload, signature] = parts
    
    // Verificar la firma
    const data = new TextEncoder().encode(`${header}.${payload}`)
    const signatureBuffer = new Uint8Array(
      atob(signature.replace(/-/g, '+').replace(/_/g, '/'))
        .split('')
        .map(c => c.charCodeAt(0))
    )

    const isValid = await crypto.subtle.verify('HMAC', key, signatureBuffer, data)
    
    if (!isValid) return null

    // Decodificar el payload
    const decodedPayload = JSON.parse(
      atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
    )

    // Verificar expiración
    if (decodedPayload.exp && decodedPayload.exp < Date.now() / 1000) {
      return null
    }

    return {
      id: decodedPayload.id,
      username: decodedPayload.username
    }
  } catch (error) {
    console.error('Error verificando access token en edge:', error)
    return null
  }
}

export function extractTokenFromCookies(cookies: string | null, tokenName: string): string | null {
  if (!cookies) return null
  
  const match = cookies.match(new RegExp(`${tokenName}=([^;]+)`))
  return match ? match[1] : null
}