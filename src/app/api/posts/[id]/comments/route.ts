import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { verifyAccessToken } from '@/lib/jwt'

const prisma = new PrismaClient()

// GET - Obtener comentarios de un post específico
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const postId = parseInt(params.id)
    
    if (isNaN(postId)) {
      return NextResponse.json(
        { success: false, error: 'ID de post inválido' },
        { status: 400 }
      )
    }

    const comments = await prisma.comment.findMany({
      where: {
        postId: postId
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            displayName: true
          }
        }
      },
      orderBy: {
        createdAt: 'asc'
      }
    })

    return NextResponse.json({ success: true, comments })
  } catch (error) {
    console.error('Error fetching comments:', error)
    return NextResponse.json(
      { success: false, error: 'Error al cargar los comentarios' },
      { status: 500 }
    )
  }
}

// POST - Crear un nuevo comentario
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const postId = parseInt(params.id)
    const { content } = await request.json()

    if (isNaN(postId)) {
      return NextResponse.json(
        { success: false, error: 'ID de post inválido' },
        { status: 400 }
      )
    }

    if (!content || content.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'El comentario no puede estar vacío' },
        { status: 400 }
      )
    }

    if (content.length > 300) {
      return NextResponse.json(
        { success: false, error: 'El comentario es demasiado largo (máximo 300 caracteres)' },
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

    // Verificar que el post existe
    const post = await prisma.post.findUnique({
      where: { id: postId }
    })

    if (!post) {
      return NextResponse.json(
        { success: false, error: 'Post no encontrado' },
        { status: 404 }
      )
    }

    // Crear el comentario
    const comment = await prisma.comment.create({
      data: {
        content: content.trim(),
        postId: postId,
        authorId: decoded.id
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            displayName: true
          }
        }
      }
    })

    return NextResponse.json({ success: true, comment })
  } catch (error) {
    console.error('Error creating comment:', error)
    return NextResponse.json(
      { success: false, error: 'Error al crear el comentario' },
      { status: 500 }
    )
  }
}
