import { PrismaClient } from '@prisma/client'
import { NextResponse } from 'next/server'
import { extractTokenFromCookies, verifyAccessToken } from '../../../../lib/jwt'

const prisma = new PrismaClient()

export async function PUT(request: Request) {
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

    const { displayName, bio, avatar } = await request.json()

    // Validaciones
    if (displayName && displayName.length > 50) {
      return NextResponse.json({ error: 'El nombre no puede tener más de 50 caracteres' }, { status: 400 })
    }

    if (bio && bio.length > 500) {
      return NextResponse.json({ error: 'La biografía no puede tener más de 500 caracteres' }, { status: 400 })
    }

    try {
      const updatedUser = await prisma.user.update({
        where: { id: decoded.id },
        data: {
          ...(displayName !== undefined && { displayName: displayName.trim() || null }),
          ...(bio !== undefined && { bio: bio.trim() || null }),
          ...(avatar !== undefined && { avatar: avatar || null })
        },
        select: {
          id: true,
          username: true,
          displayName: true,
          bio: true,
          avatar: true
        }
      })

      return NextResponse.json({ 
        success: true,
        message: 'Perfil actualizado exitosamente',
        user: updatedUser
      })
    } catch (dbError) {
      console.log('🔌 Base de datos no disponible para actualizar perfil', dbError)
      return NextResponse.json({ 
        success: false,
        error: 'Error de base de datos - modo offline activado'
      }, { status: 503 })
    }

  } catch (error) {
    console.error('Error actualizando perfil:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
