import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { extractTokenFromCookies, verifyAccessToken } from '../../../lib/jwt'

// Crear nueva instancia de PrismaClient para evitar problemas de cache
const prisma = new PrismaClient()

// GET - Obtener todos los posts
export async function GET() {
  try {
    const posts = await prisma.post.findMany({
      include: {
        author: {
          select: {
            id: true,
            username: true,
            displayName: true,
            avatar: true
          }
        },
        likes: {
          select: {
            userId: true
          }
        },
        _count: {
          select: {
            likes: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    // Formatear posts para el frontend
    const formattedPosts = posts.map(post => ({
      id: post.id,
      content: post.content,
      createdAt: post.createdAt,
      author: {
        id: post.author.id,
        username: post.author.username,
        name: post.author.displayName || post.author.username || 'Usuario',
        avatar: post.author.avatar
      },
      likesCount: post._count.likes,
      likedByUsers: post.likes.map(like => like.userId)
    }))

    return NextResponse.json({ posts: formattedPosts })
  } catch (error) {
    console.error('Error fetching posts:', error)
    
    // Si hay error de conexión a BD, devolver respuesta que indique offline
    if (error instanceof Error && (
      error.message.includes('Can\'t reach database') ||
      error.message.includes('connection') ||
      error.message.includes('timeout')
    )) {
      return NextResponse.json({ 
        error: 'Database connection failed', 
        offline: true 
      }, { status: 503 })
    }
    
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

// POST - Crear nuevo post
export async function POST(request: Request) {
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

    const { content } = await request.json()

    if (!content || content.trim().length === 0) {
      return NextResponse.json({ error: 'El contenido del post no puede estar vacío' }, { status: 400 })
    }

    if (content.length > 500) {
      return NextResponse.json({ error: 'El post no puede tener más de 500 caracteres' }, { status: 400 })
    }

    const newPost = await prisma.post.create({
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
            avatar: true
          }
        },
        _count: {
          select: {
            likes: true
          }
        }
      }
    })

    const formattedPost = {
      id: newPost.id,
      content: newPost.content,
      createdAt: newPost.createdAt,
      author: {
        id: newPost.author.id,
        username: newPost.author.username,
        name: newPost.author.displayName || newPost.author.username || 'Usuario',
        avatar: newPost.author.avatar
      },
      likesCount: newPost._count.likes,
      likedByUsers: []
    }

    return NextResponse.json({ post: formattedPost }, { status: 201 })
  } catch (error) {
    console.error('Error creating post:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
