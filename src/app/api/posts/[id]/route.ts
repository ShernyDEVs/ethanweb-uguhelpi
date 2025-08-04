import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { extractTokenFromCookies, verifyAccessToken } from '../../../../lib/jwt'

const prisma = new PrismaClient()

// DELETE - Eliminar un post
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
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

    // Verificar si el post existe y si el usuario es el autor
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: {
        id: true,
        authorId: true
      }
    })

    if (!post) {
      return NextResponse.json({ error: 'Post no encontrado' }, { status: 404 })
    }

    // Solo el autor puede eliminar su post
    if (post.authorId !== decoded.id) {
      return NextResponse.json({ error: 'No tienes permisos para eliminar este post' }, { status: 403 })
    }

    // Eliminar el post (los likes se eliminan automáticamente por CASCADE)
    await prisma.post.delete({
      where: { id: postId }
    })

    return NextResponse.json({ 
      message: 'Post eliminado exitosamente',
      postId 
    })

  } catch (error) {
    console.error('Error deleting post:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
