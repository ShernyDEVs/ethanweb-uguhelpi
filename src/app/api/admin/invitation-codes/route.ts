import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { extractTokenFromCookies, verifyAccessToken } from '../../../../lib/jwt'

const prisma = new PrismaClient()

// Función para generar un código aleatorio
function generateInvitationCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let result = ''
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

export async function POST(request: Request) {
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

    // Verificar acceso de admin
    const adminAccess = extractTokenFromCookies(cookies, 'admin_access')
    if (adminAccess !== 'granted') {
      return NextResponse.json({ error: 'Acceso de admin requerido' }, { status: 403 })
    }

    const { quantity = 1 } = await request.json()

    if (quantity < 1 || quantity > 50) {
      return NextResponse.json({ error: 'Cantidad debe ser entre 1 y 50' }, { status: 400 })
    }

    const codes = []
    
    for (let i = 0; i < quantity; i++) {
      let code = generateInvitationCode()
      
      // Verificar que el código no exista ya
      let existingCode = await prisma.invitationCode.findUnique({
        where: { code }
      })
      
      // Si existe, generar uno nuevo
      while (existingCode) {
        code = generateInvitationCode()
        existingCode = await prisma.invitationCode.findUnique({
          where: { code }
        })
      }

      // Crear el código en la base de datos
      const newCode = await prisma.invitationCode.create({
        data: { code }
      })
      
      codes.push(newCode)
    }

    return NextResponse.json({ 
      message: `${codes.length} código(s) generado(s) exitosamente`,
      codes 
    })

  } catch (error) {
    console.error('Error generando códigos:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

export async function GET(request: Request) {
  try {
    // Verificar autenticación
    const cookies = request.headers.get('cookie')
    const token = extractTokenFromCookies(cookies, 'token')

    if (!token) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const decodedGet = verifyAccessToken(token)
    if (!decodedGet) {
      return NextResponse.json({ error: 'Token inválido' }, { status: 401 })
    }

    // Verificar acceso de admin
    const adminAccess = extractTokenFromCookies(cookies, 'admin_access')
    if (adminAccess !== 'granted') {
      return NextResponse.json({ error: 'Acceso de admin requerido' }, { status: 403 })
    }

    const decoded = verifyAccessToken(token)
    if (!decoded) {
      return NextResponse.json({ error: 'Token inválido' }, { status: 401 })
    }

    // Obtener todos los códigos
    const codes = await prisma.invitationCode.findMany({
      orderBy: { createdAt: 'desc' }
    })

    const stats = {
      total: codes.length,
      used: codes.filter(code => code.isUsed).length,
      available: codes.filter(code => !code.isUsed).length
    }

    return NextResponse.json({ codes, stats })

  } catch (error) {
    console.error('Error obteniendo códigos:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
