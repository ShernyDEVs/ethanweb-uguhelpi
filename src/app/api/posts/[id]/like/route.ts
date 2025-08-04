import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { extractTokenFromCookies, verifyAccessToken } from '../../../../../lib/jwt'

const prisma = new PrismaClient()

// POST - Dar o quitar like a un post
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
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

    const { id } = await params
    const postId = parseInt(id)
    
    if (isNaN(postId)) {
      return NextResponse.json({ error: 'ID de post inválido' }, { status: 400 })
    }

    // Verificar si el post existe
    const post = await prisma.post.findUnique({
      where: { id: postId }
    })

    if (!post) {
      return NextResponse.json({ error: 'Post no encontrado' }, { status: 404 })
    }

    // Verificar si el usuario ya dio like
    const existingLike = await prisma.like.findUnique({
      where: {
        userId_postId: {
          userId: decoded.id,
          postId: postId
        }
      }
    })

    let action: 'liked' | 'unliked'

    if (existingLike) {
      // Si ya existe, quitar el like
      await prisma.like.delete({
        where: {
          id: existingLike.id
        }
      })
      action = 'unliked'
    } else {
      // Si no existe, dar like
      await prisma.like.create({
        data: {
          userId: decoded.id,
          postId: postId
        }
      })
      action = 'liked'
    }

    // Obtener el conteo actualizado de likes
    const likesCount = await prisma.like.count({
      where: { postId: postId }
    })

    return NextResponse.json({ 
      action, 
      likesCount,
      postId 
    })

  } catch (error) {
    console.error('Error toggling like:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
