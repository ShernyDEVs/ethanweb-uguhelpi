import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'

const prisma = new PrismaClient()

export async function POST(request: Request) {
  try {
    const { username, password, invitationCode } = await request.json()

    if (!username || !password || !invitationCode) {
      return new Response('Faltan datos', { status: 400 })
    }

    // Verificar si el username ya existe
    const existingUser = await prisma.user.findUnique({
      where: { username: username },
    })

    if (existingUser) {
      return new Response('El nombre de usuario ya está en uso', { status: 400 })
    }

    const code = await prisma.invitationCode.findUnique({
      where: { code: invitationCode },
    })

    if (!code || code.isUsed) {
      return new Response('Código inválido o ya usado', { status: 400 })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    await prisma.user.create({
      data: {
        username,
        password: hashedPassword,
        isActive: true,
      },
    })

    await prisma.invitationCode.update({
      where: { code: invitationCode },
      data: { isUsed: true },
    })

    return new Response('Usuario registrado correctamente', { status: 201 })
  } catch (error) {
    console.error('Error in register API:', error)
    
    // Manejar error de constraint único
    if (error instanceof Error && 'code' in error && error.code === 'P2002') {
      return new Response('El nombre de usuario ya está en uso', { status: 400 })
    }
    
    return new Response('Error interno del servidor', { status: 500 })
  }
}