import { useState, useEffect } from 'react'
import { sampleMessages } from '@/lib/sampleMessages'

interface Message {
  id: number
  content: string
  createdAt: string
  author: {
    id: number
    username: string
    displayName?: string
  }
}

export const useMessages = () => {
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [newMessagesCount, setNewMessagesCount] = useState(0)

  // Cargar mensajes iniciales
  const fetchMessages = async (isInitial = false) => {
    try {
      if (isInitial) {
        setLoading(true)
      }
      
      const response = await fetch('/api/messages', {
        credentials: 'include' // Incluir cookies
      })
      
      if (!response.ok) {
        // El servidor respondió pero con error
        const data = await response.json()
        
        // Verificar si es error de base de datos / modo offline
        if (response.status === 503 && data.offline) {
          console.log('🔌 Base de datos offline - usando mensajes de ejemplo')
          if (isInitial) {
            setMessages(sampleMessages)
          }
          return
        }
        
        // Otros errores del servidor
        console.error('Error del servidor:', data.error)
        if (isInitial) {
          setMessages(sampleMessages)
        }
        return
      }

      const data = await response.json()
      
      if (data.success) {
        console.log('📨 Mensajes cargados desde base de datos:', data.messages.length)
        setMessages(data.messages)
      } else {
        console.error('Error en respuesta:', data.error)
        if (isInitial) {
          console.log('🔌 Usando modo offline para mensajes')
          setMessages(sampleMessages)
        }
      }
    } catch (error) {
      console.error('Error de conexión:', error)
      // Fallback a mensajes de ejemplo solo si es carga inicial
      if (isInitial) {
        console.log('🔌 Sin conexión - usando modo offline para mensajes')
        setMessages(sampleMessages)
      }
    } finally {
      if (isInitial) {
        setLoading(false)
      }
    }
  }

  // Enviar un nuevo mensaje
  const sendMessage = async (content: string) => {
    if (!content.trim()) return false

    try {
      setSending(true)
      
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Incluir cookies
        body: JSON.stringify({ content: content.trim() })
      })
      
      if (!response.ok) {
        const data = await response.json()
        
        // Verificar si es error de base de datos / modo offline
        if (response.status === 503 && data.offline) {
          console.log('🔌 Base de datos offline - creando mensaje offline')
          // Fallback: crear mensaje temporal si la BD está offline
          const fallbackMessage: Message = {
            id: Date.now(),
            content: content.trim(),
            createdAt: new Date().toISOString(),
            author: {
              id: 999, // ID temporal del usuario actual
              username: "usuario_offline",
              displayName: "Usuario Actual"
            }
          }
          setMessages(prev => [...prev, fallbackMessage])
          return true
        }
        
        console.error('Error del servidor:', data.error)
        return false
      }
      
      const data = await response.json()
      
      if (data.success) {
        console.log('� Mensaje enviado exitosamente a BD:', data.message.content)
        // Agregar el mensaje al estado local inmediatamente
        setMessages(prev => [...prev, data.message])
        return true
      } else {
        console.error('Error en respuesta:', data.error)
        return false
      }
    } catch (error) {
      console.error('Error sending message:', error)
      // Fallback: crear mensaje temporal si falla la conexión
      const fallbackMessage: Message = {
        id: Date.now(),
        content: content.trim(),
        createdAt: new Date().toISOString(),
        author: {
          id: 999, // ID temporal del usuario actual
          username: "usuario_offline",
          displayName: "Usuario Actual"
        }
      }
      setMessages(prev => [...prev, fallbackMessage])
      console.log('🔌 Mensaje creado en modo offline por error de conexión')
      return true
    } finally {
      setSending(false)
    }
  }

  // Recargar mensajes desde la base de datos
  const refreshMessages = () => {
    fetchMessages(false) // Recargar sin mostrar loading
  }

  // Marcar mensajes como leídos
  const markMessagesAsRead = () => {
    setNewMessagesCount(0)
  }

  useEffect(() => {
    fetchMessages(true) // Carga inicial
    
    // Polling cada 5 segundos para obtener mensajes nuevos de otros usuarios
    const interval = setInterval(() => {
      fetchMessages(false) // Usar directamente fetchMessages para evitar dependencias
    }, 5000)
    
    return () => clearInterval(interval)
  }, []) // fetchMessages se puede omitir ya que no cambia

  return {
    messages,
    loading,
    sending,
    newMessagesCount,
    sendMessage,
    refreshMessages,
    markMessagesAsRead
  }
}
