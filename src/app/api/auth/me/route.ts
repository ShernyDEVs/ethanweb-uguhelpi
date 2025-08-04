import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { extractTokenFromCookies, verifyAccessToken } from '../../../../lib/jwt'

const prisma = new PrismaClient()

export async function GET(request: Request) {
  try {
    const cookies = request.headers.get('cookie')
    const token = extractTokenFromCookies(cookies, 'token')

    if (!token) {
      return NextResponse.json({ error: 'No token provided' }, { status: 401 })
    }

    const decoded = verifyAccessToken(token)
    if (!decoded) {
      return NextResponse.json({ error: 'Token inválido' }, { status: 401 })
    }

    try {
      const user = await prisma.user.findUnique({
        where: { id: decoded.id },
        select: {
          id: true,
          username: true,
          displayName: true,
          bio: true,
          avatar: true,
          isActive: true,
          createdAt: true
        }
      })

      if (!user || !user.isActive) {
        return NextResponse.json({ error: 'Usuario no válido' }, { status: 403 })
      }

      return NextResponse.json({ 
        user: {
          id: user.id,
          username: user.username,
          displayName: user.displayName || user.username,
          bio: user.bio,
          avatar: user.avatar
        }
      })
    } catch (dbError) {
      console.log('🔌 Base de datos no disponible, usando modo offline para autenticación', dbError)
      // Modo offline - simular usuario basado en el token
      return NextResponse.json({ 
        user: {
          id: decoded.id,
          username: decoded.username || 'usuario_offline',
          displayName: decoded.username || 'Usuario Offline',
          bio: 'Usuario en modo offline',
          avatar: null
        }
      })
    }

  } catch (error) {
    console.error('Error en /api/auth/me:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
