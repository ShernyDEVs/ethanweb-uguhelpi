import { useState, useEffect } from 'react'

interface PostAuthor {
  id: number
  username: string
  name: string
  avatar?: string
}

interface Post {
  id: number
  content: string
  createdAt: string
  author: PostAuthor
  likesCount: number
  likedByUsers: number[]
}

interface UsePosts {
  posts: Post[]
  loading: boolean
  createPost: (content: string) => Promise<{ success: boolean; error?: string }>
  deletePost: (postId: number) => Promise<{ success: boolean; error?: string }>
  toggleLike: (postId: number) => Promise<void>
  refreshPosts: () => Promise<void>
}

// Posts de ejemplo para modo offline
const samplePosts: Post[] = [
  {
    id: 1,
    content: "¡Bienvenidos a nuestra plataforma social con glassmorphism! 🌟",
    createdAt: new Date(Date.now() - 86400000).toISOString(), // 1 día atrás
    author: { id: 1, username: "admin", name: "Administrador" },
    likesCount: 15,
    likedByUsers: [2, 3, 4]
  },
  {
    id: 2,
    content: "El diseño con efectos de cristal se ve increíble. ¿Qué opinan? 💎",
    createdAt: new Date(Date.now() - 43200000).toISOString(), // 12 horas atrás
    author: { id: 2, username: "maria", name: "María González" },
    likesCount: 8,
    likedByUsers: [1, 3]
  },
  {
    id: 3,
    content: "Acabo de probar el sistema de scroll inteligente en el chat, funciona perfecto 🚀",
    createdAt: new Date(Date.now() - 21600000).toISOString(), // 6 horas atrás
    author: { id: 3, username: "carlos", name: "Carlos Rodríguez" },
    likesCount: 12,
    likedByUsers: [1, 2, 4, 5]
  }
]

export function usePosts(): UsePosts {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)

  const fetchPosts = async () => {
    try {
      const response = await fetch('/api/posts', {
        credentials: 'include' // Incluir cookies
      })
      
      if (!response.ok) {
        // El servidor respondió pero con error
        const data = await response.json()
        
        // Verificar si es error de base de datos / modo offline
        if (response.status === 503 && data.offline) {
          console.log('🔌 Base de datos offline - usando posts de ejemplo')
          setPosts(samplePosts)
          return
        }
        
        // Otros errores del servidor
        console.error('Error del servidor:', data.error)
        setPosts(samplePosts)
        return
      }

      const data = await response.json()
      setPosts(data.posts)
    } catch (error) {
      console.error('Error de conexión:', error)
      // Modo offline - usar posts de ejemplo
      console.log('🔌 Sin conexión - usando modo offline para posts')
      setPosts(samplePosts)
    } finally {
      setLoading(false)
    }
  }

  const createPost = async (content: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch('/api/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Incluir cookies
        body: JSON.stringify({ content }),
      })

      if (!response.ok) {
        const data = await response.json()
        
        // Verificar si es error de base de datos / modo offline
        if (response.status === 503 && data.offline) {
          // Modo offline - simular creación de post
          const newPost: Post = {
            id: Date.now(),
            content,
            createdAt: new Date().toISOString(),
            author: { id: 999, username: "usuario_offline", name: "Usuario Actual" },
            likesCount: 0,
            likedByUsers: []
          }
          setPosts(prev => [newPost, ...prev])
          return { success: true }
        }
        
        return { success: false, error: data.error || 'Error al crear el post' }
      }

      const data = await response.json()
      // Agregar el nuevo post al inicio de la lista
      setPosts(prevPosts => [data.post, ...prevPosts])
      return { success: true }
    } catch (error) {
      console.error('Error creating post:', error)
      // Modo offline - simular creación de post
      const newPost: Post = {
        id: Date.now(),
        content,
        createdAt: new Date().toISOString(),
        author: { id: 999, username: "usuario_offline", name: "Usuario Actual" },
        likesCount: 0,
        likedByUsers: []
      }
      setPosts(prev => [newPost, ...prev])
      return { success: true }
    }
  }

  const deletePost = async (postId: number): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch(`/api/posts/${postId}`, {
        method: 'DELETE',
        credentials: 'include' // Incluir cookies
      })

      const data = await response.json()

      if (response.ok) {
        // Remover el post de la lista local
        setPosts(prevPosts => prevPosts.filter(post => post.id !== postId))
        return { success: true }
      } else {
        return { success: false, error: data.error }
      }
    } catch (error) {
      console.error('Error deleting post:', error)
      return { success: false, error: 'Error de conexión' }
    }
  }

  const toggleLike = async (postId: number) => {
    try {
      const response = await fetch(`/api/posts/${postId}/like`, {
        method: 'POST',
        credentials: 'include' // Incluir cookies
      })

      const data = await response.json()

      if (response.ok) {
        // Actualizar el post en la lista local
        setPosts(prevPosts =>
          prevPosts.map(post =>
            post.id === postId
              ? { 
                  ...post, 
                  likesCount: data.likesCount
                }
              : post
          )
        )
      } else {
        console.error('Error toggling like:', data.error)
      }
    } catch (error) {
      console.error('Error toggling like:', error)
    }
  }

  const refreshPosts = async () => {
    setLoading(true)
    await fetchPosts()
  }

  useEffect(() => {
    fetchPosts()
  }, [])

  return {
    posts,
    loading,
    createPost,
    deletePost,
    toggleLike,
    refreshPosts
  }
}
