import { PrismaClient } from '@prisma/client'
import { NextResponse } from 'next/server'
import { verifyRefreshToken, generateAccessToken, extractTokenFromCookies } from '../../../lib/jwt'

const prisma = new PrismaClient()

export async function POST(request: Request) {
  try {
    const cookies = request.headers.get('cookie')
    const refreshToken = extractTokenFromCookies(cookies, 'refreshToken')

    if (!refreshToken) {
      return NextResponse.json({ error: 'No hay refresh token' }, { status: 401 })
    }

    const decoded = verifyRefreshToken(refreshToken)
    if (!decoded) {
      return NextResponse.json({ error: 'Refresh token inválido' }, { status: 403 })
    }

    try {
      const user = await prisma.user.findUnique({
        where: { id: decoded.id },
      })

      if (!user || !user.isActive) {
        return NextResponse.json({ error: 'Usuario no válido' }, { status: 403 })
      }

      // Verificar que el refresh token coincida con el almacenado
      if (user.refreshToken !== refreshToken) {
        return NextResponse.json({ error: 'Refresh token no válido' }, { status: 403 })
      }

      const newAccessToken = generateAccessToken({ id: user.id, username: user.username || 'unknown' })

      const response = NextResponse.json({ 
        message: 'Token renovado',
        user: {
          id: user.id,
          username: user.username || 'unknown',
          displayName: user.displayName || user.username || 'unknown'
        }
      })
      
      response.cookies.set('token', newAccessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 900 // 15 minutos
      })

      return response
    } catch (dbError) {
      console.log('🔌 Base de datos no disponible, usando modo offline para refresh token', dbError)
      // Modo offline - generar nuevo token basado en el refresh token
      const newAccessToken = generateAccessToken({ 
        id: decoded.id, 
        username: 'usuario_offline' 
      })

      const response = NextResponse.json({ 
        message: 'Token renovado (modo offline)',
        user: {
          id: decoded.id,
          username: 'usuario_offline',
          displayName: 'Usuario Offline'
        }
      })
      
      response.cookies.set('token', newAccessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 900 // 15 minutos
      })

      return response
    }

  } catch (error) {
    console.error('Error en refresh token:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
