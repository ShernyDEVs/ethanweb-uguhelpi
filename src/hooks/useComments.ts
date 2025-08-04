import { useState, useEffect } from 'react'

interface Comment {
  id: number
  content: string
  createdAt: string
  author: {
    id: number
    username: string
    displayName?: string
  }
}

export const useComments = (postId: number) => {
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)

  // Cargar comentarios
  const fetchComments = async () => {
    try {
      const response = await fetch(`/api/posts/${postId}/comments`, {
        credentials: 'include'
      })
      const data = await response.json()
      
      if (response.ok && data.success) {
        setComments(data.comments)
      } else {
        console.error('Error fetching comments:', data.error)
      }
    } catch (error) {
      console.error('Error fetching comments:', error)
    } finally {
      setLoading(false)
    }
  }

  // Enviar comentario
  const sendComment = async (content: string) => {
    if (!content.trim()) return false

    setSending(true)
    try {
      const response = await fetch(`/api/posts/${postId}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ content }),
      })

      const data = await response.json()
      
      if (response.ok && data.success) {
        // Agregar el nuevo comentario a la lista
        setComments(prev => [...prev, data.comment])
        return true
      } else {
        console.error('Error sending comment:', data.error)
        return false
      }
    } catch (error) {
      console.error('Error sending comment:', error)
      return false
    } finally {
      setSending(false)
    }
  }

  useEffect(() => {
    fetchComments()
  }, [postId])

  return {
    comments,
    loading,
    sending,
    sendComment,
    refreshComments: fetchComments
  }
}
