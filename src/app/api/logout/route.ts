import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { extractTokenFromCookies, verifyAccessToken } from '../../../lib/jwt'

const prisma = new PrismaClient()

export async function POST(request: Request) {
  try {
    const cookies = request.headers.get('cookie')
    const accessToken = extractTokenFromCookies(cookies, 'token')
    
    // Si hay un token de acceso válido, limpiar el refresh token de la BD
    if (accessToken) {
      const decoded = verifyAccessToken(accessToken)
      if (decoded) {
        await prisma.user.update({
          where: { id: decoded.id },
          data: { refreshToken: null }
        })
      }
    }

    const response = NextResponse.json({ message: 'Sesión cerrada exitosamente' })

    // Limpiar cookies
    response.cookies.set('token', '', { 
      httpOnly: true, 
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/', 
      expires: new Date(0) 
    })
    
    response.cookies.set('refreshToken', '', { 
      httpOnly: true, 
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/', 
      expires: new Date(0) 
    })

    // También limpiar la cookie de acceso admin
    response.cookies.set('admin_access', '', { 
      httpOnly: true, 
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/', 
      expires: new Date(0) 
    })

    return response
  } catch (error) {
    console.error('Error en logout:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
