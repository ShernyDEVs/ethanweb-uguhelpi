import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { verifyAccessToken } from '@/lib/jwt'

const prisma = new PrismaClient()

// GET - Obtener todos los mensajes del chat global
export async function GET() {
  try {
    const messages = await prisma.message.findMany({
      include: {
        author: {
          select: {
            id: true,
            username: true,
            displayName: true,
            email: true
          }
        }
      },
      orderBy: {
        createdAt: 'asc'
      }
    })

    return NextResponse.json({ success: true, messages })
  } catch (error) {
    console.error('Error fetching messages:', error)
    
    // Si hay error de conexión a BD, indicar offline
    if (error instanceof Error && (
      error.message.includes('Can\'t reach database') ||
      error.message.includes('connection') ||
      error.message.includes('timeout')
    )) {
      return NextResponse.json({ 
        success: false, 
        error: 'Database connection failed', 
        offline: true 
      }, { status: 503 })
    }
    
    return NextResponse.json(
      { success: false, error: 'Error al cargar los mensajes' },
      { status: 500 }
    )
  }
}

// POST - Crear un nuevo mensaje en el chat global
export async function POST(request: NextRequest) {
  try {
    const { content } = await request.json()

    if (!content || content.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'El mensaje no puede estar vacío' },
        { status: 400 }
      )
    }

    if (content.length > 500) {
      return NextResponse.json(
        { success: false, error: 'El mensaje es demasiado largo' },
        { status: 400 }
      )
    }

    // Verificar token JWT
    const token = request.cookies.get('token')?.value
    if (!token) {
      return NextResponse.json(
        { success: false, error: 'No autorizado' },
        { status: 401 }
      )
    }

    const decoded = verifyAccessToken(token)
    if (!decoded) {
      return NextResponse.json(
        { success: false, error: 'Token inválido' },
        { status: 401 }
      )
    }

    // Crear el mensaje
    const message = await prisma.message.create({
      data: {
        content: content.trim(),
        authorId: decoded.id
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            displayName: true,
            email: true
          }
        }
      }
    })

    return NextResponse.json({ success: true, message })
  } catch (error) {
    console.error('Error creating message:', error)
    return NextResponse.json(
      { success: false, error: 'Error al enviar el mensaje' },
      { status: 500 }
    )
  }
}
