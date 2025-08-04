import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { extractTokenFromCookies, verifyAccessToken } from '../../../../../lib/jwt'

const prisma = new PrismaClient()

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    // Verificar autenticación
    const cookies = request.headers.get('cookie')
    const token = extractTokenFromCookies(cookies, 'token')

    if (!token) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const decoded = verifyAccessToken(token)
    if (!decoded) {
      return NextResponse.json({ error: 'Token inválido' }, { status: 401 })
    }

    const codeId = parseInt(params.id)
    
    if (isNaN(codeId)) {
      return NextResponse.json({ error: 'ID inválido' }, { status: 400 })
    }

    // Verificar si el código existe
    const existingCode = await prisma.invitationCode.findUnique({
      where: { id: codeId }
    })

    if (!existingCode) {
      return NextResponse.json({ error: 'Código no encontrado' }, { status: 404 })
    }

    // Eliminar el código
    await prisma.invitationCode.delete({
      where: { id: codeId }
    })

    return NextResponse.json({ message: 'Código eliminado exitosamente' })

  } catch (error) {
    console.error('Error eliminando código:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
