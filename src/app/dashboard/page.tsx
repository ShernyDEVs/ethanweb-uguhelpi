"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "../../hooks/useAuth"
import { usePosts } from "../../hooks/usePosts"
import { useMessages } from "../../hooks/useMessages"
import { EditProfileModal } from "../../components/EditProfileModal"
import { ConnectionStatus } from "../../components/ui/connection-status"
import { Input } from "../../../components/ui/input"
import { ScrollArea } from "../../../components/ui/scroll-area"
import { Avatar, AvatarFallback, AvatarImage } from "../../../components/ui/avatar"
import {
  CalendarIcon,
  Clock,
  Download,
  Mail,
  MessageCircle,
  Send,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Link,
  Heart,
  MessageSquare,
  Share,
  LogOut,
  Settings,
  Trash2,
  Edit,
} from "lucide-react"

export default function LiquidGlassSocial() {
  const router = useRouter()
  const { user, loading, logout } = useAuth()
  const { posts: realPosts, loading: postsLoading, createPost, deletePost, toggleLike } = usePosts()
  const { messages, loading: messagesLoading, sending, sendMessage, newMessagesCount, markMessagesAsRead } = useMessages()
  const [newPostContent, setNewPostContent] = useState("")
  const [isCreatingPost, setIsCreatingPost] = useState(false)
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false)
  const [expandedComments, setExpandedComments] = useState<Set<number>>(new Set())
  const [commentInputs, setCommentInputs] = useState<{[key: number]: string}>({})
  const [currentDate, setCurrentDate] = useState(new Date())
  const [chatMessage, setChatMessage] = useState("")
  const [isGoogleCalendarConnected, setIsGoogleCalendarConnected] = useState(false)
  const [isLoadingCalendar, setIsLoadingCalendar] = useState(false)

  const chatScrollRef = useRef<HTMLDivElement>(null)
  const [isUserAtBottom, setIsUserAtBottom] = useState(true)
  const [showNewMessagesButton, setShowNewMessagesButton] = useState(false)
  const [todayActivities, setTodayActivities] = useState([
    {
      id: 1,
      title: "Reunión con cliente",
      time: "14:00",
      status: "pending",
      priority: "high",
      source: "manual",
      description: "",
    },
    {
      id: 2,
      title: "Revisar diseños",
      time: "16:30",
      status: "pending",
      priority: "medium",
      source: "manual",
      description: "",
    },
    {
      id: 3,
      title: "Llamada de equipo",
      time: "18:00",
      status: "completed",
      priority: "low",
      source: "manual",
      description: "",
    },
  ])
  
  // Verificar autenticación del lado del cliente
  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
    }
  }, [user, loading, router])

  // Función para detectar si el usuario está cerca del final del chat
  const checkIfUserAtBottom = () => {
    if (chatScrollRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = chatScrollRef.current
      const threshold = 10 // MUY estricto - solo 10px del final
      const atBottom = scrollHeight - scrollTop - clientHeight < threshold
      console.log('🔍 SCROLL DEBUG:', {
        scrollTop,
        scrollHeight,
        clientHeight,
        difference: scrollHeight - scrollTop - clientHeight,
        threshold,
        atBottom,
        manualScroll: 'Usuario hizo scroll manual'
      })
      setIsUserAtBottom(atBottom)
      return atBottom
    }
    return false
  }

  // Función para hacer scroll al final
  const scrollToBottom = useCallback(() => {
    if (chatScrollRef.current) {
      console.log('📍 EJECUTANDO scrollToBottom()');
      const element = chatScrollRef.current;
      console.log('📍 Scroll antes:', {
        scrollTop: element.scrollTop,
        scrollHeight: element.scrollHeight,
        clientHeight: element.clientHeight
      });
      
      // Scroll al final de forma más robusta
      element.scrollTop = element.scrollHeight;
      
      // Forzar scroll con timeout para asegurar que funcione
      setTimeout(() => {
        if (element) {
          element.scrollTop = element.scrollHeight;
          console.log('📍 Scroll después:', {
            scrollTop: element.scrollTop,
            scrollHeight: element.scrollHeight,
            clientHeight: element.clientHeight
          });
        }
      }, 50);
      
      setIsUserAtBottom(true)
      markMessagesAsRead()
      setShowNewMessagesButton(false)
    } else {
      console.log('❌ chatScrollRef.current es null');
    }
  }, [markMessagesAsRead])

  // Scroll inteligente del chat cuando se añaden mensajes
  useEffect(() => {
    if (messages.length > 0) {
      // Mostrar el botón si hay mensajes nuevos
      if (newMessagesCount > 0) {
        setShowNewMessagesButton(true)
      } else {
        setShowNewMessagesButton(false)
      }
      
      // Solo hacer scroll automático si el usuario está REALMENTE al final (threshold muy bajo)
      if (isUserAtBottom && newMessagesCount > 0) {
        setTimeout(() => {
          if (chatScrollRef.current) {
            chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight
          }
        }, 100)
        // NO llamar markMessagesAsRead() aquí - solo cuando el usuario hace clic en el botón
      }
    }
  }, [messages, isUserAtBottom, newMessagesCount, scrollToBottom, showNewMessagesButton])

  // Event listener para detectar scroll manual
  useEffect(() => {
    const scrollElement = chatScrollRef.current
    if (scrollElement) {
      const handleScroll = () => {
        const wasAtBottom = checkIfUserAtBottom()
        
        // Si el usuario hizo scroll manual y no está al final, mostrar botón si hay mensajes
        if (!wasAtBottom && newMessagesCount > 0) {
          setShowNewMessagesButton(true)
        }
      }

      scrollElement.addEventListener('scroll', handleScroll)
      return () => scrollElement.removeEventListener('scroll', handleScroll)
    }
  }, [newMessagesCount])

  // Mostrar estado de carga mientras verifica la autenticación
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex items-center justify-center">
        <div className="glass-card p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white/80">Verificando acceso...</p>
        </div>
      </div>
    )
  }

  // No mostrar contenido si no hay usuario autenticado
  if (!user) {
    return null
  }

  const emails = [
    {
      from: "cliente@empresa.com",
      subject: "Reunión proyecto",
      preview: "Hola, necesitamos coordinar...",
      time: "09:15",
    },
    { from: "team@design.com", subject: "Nuevos recursos", preview: "Te enviamos los assets...", time: "08:45" },
    { from: "newsletter@tech.com", subject: "Tendencias 2024", preview: "Las últimas tendencias en...", time: "07:30" },
  ]

  const resources = [
    { name: "UI Kit Liquid Glass", size: "15.2 MB", type: "Figma" },
    { name: "Iconos Glassmorphism", size: "8.7 MB", type: "SVG" },
    { name: "Paleta de Colores", size: "2.1 MB", type: "ASE" },
  ]

  // Función para generar colores consistentes basados en el nombre
  const getUserColor = (name: string) => {
    const colors = [
      "text-red-400",
      "text-blue-400",
      "text-green-400",
      "text-yellow-400",
      "text-purple-400",
      "text-pink-400",
      "text-indigo-400",
      "text-cyan-400",
      "text-orange-400",
      "text-emerald-400",
      "text-violet-400",
      "text-rose-400",
      "text-sky-400",
      "text-lime-400",
      "text-amber-400",
      "text-teal-400",
    ]

    // Crear un hash simple del nombre para consistencia
    let hash = 0
    for (let i = 0; i < name.length; i++) {
      const char = name.charCodeAt(i)
      hash = (hash << 5) - hash + char
      hash = hash & hash // Convertir a 32bit integer
    }

    // Usar el hash para seleccionar un color
    const colorIndex = Math.abs(hash) % colors.length
    return colors[colorIndex]
  }

  // Función para crear un nuevo post
  const handleCreatePost = async () => {
    if (!newPostContent.trim() || isCreatingPost) return

    setIsCreatingPost(true)
    try {
      const result = await createPost(newPostContent)
      if (result.success) {
        setNewPostContent("")
      } else {
        console.error('Error creating post:', result.error)
        // Aquí podrías mostrar un toast de error
      }
    } catch (error) {
      console.error('Error creating post:', error)
    } finally {
      setIsCreatingPost(false)
    }
  }

  // Función para formatear timestamps
  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)

    if (diffInSeconds < 60) {
      return `${diffInSeconds}s`
    } else if (diffInSeconds < 3600) {
      return `${Math.floor(diffInSeconds / 60)}m`
    } else if (diffInSeconds < 86400) {
      return `${Math.floor(diffInSeconds / 3600)}h`
    } else {
      return `${Math.floor(diffInSeconds / 86400)}d`
    }
  }

  // Función para eliminar un post
  const handleDeletePost = async (postId: number) => {
    if (!confirm('¿Estás seguro de que quieres eliminar este post?')) {
      return
    }

    try {
      const result = await deletePost(postId)
      if (!result.success) {
        console.error('Error deleting post:', result.error)
        // Aquí podrías mostrar un toast de error
      }
    } catch (error) {
      console.error('Error deleting post:', error)
    }
  }

  const handleSendMessage = async () => {
    if (chatMessage.trim()) {
      const success = await sendMessage(chatMessage)
      
      if (success) {
        setChatMessage("")
        // Siempre hacer scroll al final después de enviar un mensaje propio
        setIsUserAtBottom(true) // Forzar que se considere al final
        setTimeout(scrollToBottom, 150) // Un poco más de tiempo para el mensaje
      }
    }
  }

  // Funciones para manejar comentarios
  const toggleComments = (postId: number) => {
    setExpandedComments(prev => {
      const newSet = new Set(prev)
      if (newSet.has(postId)) {
        newSet.delete(postId)
      } else {
        newSet.add(postId)
      }
      return newSet
    })
  }

  const handleCommentInputChange = (postId: number, value: string) => {
    setCommentInputs(prev => ({
      ...prev,
      [postId]: value
    }))
  }

  const handleSendComment = async (postId: number) => {
    const content = commentInputs[postId]?.trim()
    if (!content) return

    try {
      const response = await fetch(`/api/posts/${postId}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ content }),
      })

      if (response.ok) {
        // Limpiar el input
        setCommentInputs(prev => ({
          ...prev,
          [postId]: ''
        }))
        // Aquí podrías refrescar los comentarios si es necesario
      }
    } catch (error) {
      console.error('Error sending comment:', error)
    }
  }

  // Función para conectar con Google Calendar
  const connectGoogleCalendar = async () => {
    setIsLoadingCalendar(true)
    try {
      // Simulación de conexión con Google Calendar
      // En una implementación real, aquí iría la autenticación OAuth2
      await new Promise((resolve) => setTimeout(resolve, 2000))

      // Eventos simulados de Google Calendar
      const mockGoogleEvents = [
        {
          id: 10,
          title: "Standup Meeting",
          time: "09:00",
          status: "pending",
          priority: "medium",
          source: "google",
          description: "Daily standup with the team",
        },
        {
          id: 11,
          title: "Design Review",
          time: "15:00",
          status: "pending",
          priority: "high",
          source: "google",
          description: "Review new UI designs",
        },
        {
          id: 12,
          title: "Client Presentation",
          time: "17:00",
          status: "pending",
          priority: "high",
          source: "google",
          description: "Present final designs to client",
        },
      ]

      setTodayActivities((prev) => [...prev.filter((activity) => activity.source !== "google"), ...mockGoogleEvents])
      setIsGoogleCalendarConnected(true)
    } catch (error) {
      console.error("Error connecting to Google Calendar:", error)
    } finally {
      setIsLoadingCalendar(false)
    }
  }

  const refreshGoogleCalendar = async () => {
    if (!isGoogleCalendarConnected) return

    setIsLoadingCalendar(true)
    try {
      // Simulación de actualización
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Aquí iría la llamada real a la API de Google Calendar
      console.log("Calendar refreshed")
    } catch (error) {
      console.error("Error refreshing calendar:", error)
    } finally {
      setIsLoadingCalendar(false)
    }
  }

  // Calendario personalizado
  const monthNames = [
    "Enero",
    "Febrero",
    "Marzo",
    "Abril",
    "Mayo",
    "Junio",
    "Julio",
    "Agosto",
    "Septiembre",
    "Octubre",
    "Noviembre",
    "Diciembre",
  ]

  const daysOfWeek = ["D", "L", "Ma", "Mi", "J", "V", "S"]

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()

    const days = []

    // Días vacíos al inicio
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null)
    }

    // Días del mes
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(day)
    }

    return days
  }

  const navigateMonth = (direction: "prev" | "next") => {
    setCurrentDate((prev) => {
      const newDate = new Date(prev)
      if (direction === "prev") {
        newDate.setMonth(prev.getMonth() - 1)
      } else {
        newDate.setMonth(prev.getMonth() + 1)
      }
      return newDate
    })
  }

  const days = getDaysInMonth(currentDate)
  const today = new Date().getDate()
  const currentMonth = new Date().getMonth()
  const currentYear = new Date().getFullYear()
  const isCurrentMonth = currentDate.getMonth() === currentMonth && currentDate.getFullYear() === currentYear

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "text-red-400"
      case "medium":
        return "text-yellow-400"
      case "low":
        return "text-green-400"
      default:
        return "text-gray-400"
    }
  }

  const getSourceIcon = (source: string) => {
    return source === "google" ? (
      <div className="w-2 h-2 bg-blue-500 rounded-full" title="Google Calendar" />
    ) : (
      <div className="w-2 h-2 bg-gray-500 rounded-full" title="Manual" />
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-slate-900 to-blue-950 p-2">
      {/* Header con estado de conexión */}
      <div className="flex justify-end mb-2">
        <ConnectionStatus />
      </div>
      
      <div className="grid grid-cols-12 gap-3 max-w-full mx-auto">
        {/* Columna Izquierda - Sticky */}
        <div className="col-span-2 space-y-3 sticky top-2 h-fit">
          {/* Calendario Rediseñado */}
          <div className="glass-card p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <CalendarIcon className="w-4 h-4 text-blue-400" />
                <h3 className="text-white font-medium text-sm">Calendario</h3>
              </div>
              <div className="flex items-center gap-1">
                {isGoogleCalendarConnected && (
                  <button
                    onClick={refreshGoogleCalendar}
                    disabled={isLoadingCalendar}
                    className="p-1 hover:bg-white/10 rounded-lg transition-colors"
                  >
                    <RefreshCw className={`w-3 h-3 text-blue-400 ${isLoadingCalendar ? "animate-spin" : ""}`} />
                  </button>
                )}
                <button
                  onClick={connectGoogleCalendar}
                  disabled={isLoadingCalendar}
                  className="p-1 hover:bg-white/10 rounded-lg transition-colors"
                >
                  <Link
                    className={`w-3 h-3 ${
                      isGoogleCalendarConnected ? "text-green-400" : "text-gray-400"
                    } ${isLoadingCalendar ? "animate-pulse" : ""}`}
                  />
                </button>
              </div>
            </div>

            {/* Header del calendario */}
            <div className="flex items-center justify-between mb-3">
              <button
                onClick={() => navigateMonth("prev")}
                className="p-1 hover:bg-white/10 rounded-lg transition-colors"
              >
                <ChevronLeft className="w-4 h-4 text-gray-400" />
              </button>
              <span className="text-white text-sm font-medium">
                {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
              </span>
              <button
                onClick={() => navigateMonth("next")}
                className="p-1 hover:bg-white/10 rounded-lg transition-colors"
              >
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </button>
            </div>

            {/* Días de la semana */}
            <div className="grid grid-cols-7 gap-1 mb-2">
              {daysOfWeek.map((day, index) => (
                <div key={index} className="text-center text-xs text-gray-400 font-medium py-1">
                  {day}
                </div>
              ))}
            </div>

            {/* Días del mes */}
            <div className="grid grid-cols-7 gap-1">
              {days.map((day, index) => (
                <div
                  key={index}
                  className={`
                    text-center text-xs py-2 rounded-lg transition-all cursor-pointer
                    ${day === null ? "invisible" : ""}
                    ${
                      day === today && isCurrentMonth
                        ? "bg-blue-500/30 text-blue-300 font-bold border border-blue-400/50"
                        : "text-gray-300 hover:bg-white/10 hover:text-white"
                    }
                  `}
                >
                  {day}
                </div>
              ))}
            </div>

            {isGoogleCalendarConnected && (
              <div className="mt-3 text-xs text-green-400 flex items-center gap-1">
                <div className="w-2 h-2 bg-green-400 rounded-full" />
                Conectado con Google Calendar
              </div>
            )}
          </div>

          {/* Actividades de Hoy */}
          <div className="glass-card p-3">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-orange-400" />
                <h3 className="text-white font-medium text-sm">Hoy</h3>
              </div>
              <span className="text-xs text-gray-400">{todayActivities.length} tareas</span>
            </div>
            <ScrollArea className="h-40">
              <div className="space-y-2 pr-2">
                {todayActivities.map((activity) => (
                  <div key={activity.id} className="glass-item p-2 cursor-pointer hover:bg-white/5 transition-all">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        {getSourceIcon(activity.source)}
                        <span className="text-white text-xs font-medium truncate">{activity.title}</span>
                      </div>
                      <span className={`text-xs ${getPriorityColor(activity.priority)}`}>
                        {activity.priority}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400 text-xs">{activity.time}</span>
                      <div className={`w-2 h-2 rounded-full ${
                        activity.status === "completed" ? "bg-green-400" : "bg-yellow-400"
                      }`} />
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>

          {/* Recursos/Descargas */}
          <div className="glass-card p-3">
            <div className="flex items-center gap-2 mb-3">
              <Download className="w-4 h-4 text-purple-400" />
              <h3 className="text-white font-medium text-sm">Recursos</h3>
            </div>
            <div className="space-y-2">
              {resources.map((resource, index) => (
                <div key={index} className="glass-item p-2 cursor-pointer hover:bg-white/5 transition-all">
                  <div className="flex justify-between items-center">
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-xs font-medium truncate">{resource.name}</p>
                      <p className="text-gray-400 text-xs">{resource.size} • {resource.type}</p>
                    </div>
                    <Download className="w-3 h-3 text-purple-400 ml-2" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Columna Central - Scrollable */}
        <div className="col-span-8 min-h-screen">
          <div className="space-y-4 pr-2">
            {/* Formulario para crear posts */}
            <div className="glass-card p-4">
              <div className="flex items-center gap-3 mb-4">
                <Avatar className="w-10 h-10 ring-2 ring-blue-400/30">
                  <AvatarImage src={user?.avatar || "/placeholder-user.svg"} />
                  <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white text-sm">
                    {user?.displayName?.charAt(0).toUpperCase() || user?.username?.charAt(0).toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <textarea
                    value={newPostContent}
                    onChange={(e) => setNewPostContent(e.target.value)}
                    placeholder="¿Qué estás pensando?"
                    className="w-full bg-transparent text-white placeholder-gray-400 resize-none border-none outline-none text-sm"
                    rows={3}
                    maxLength={500}
                  />
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="text-xs text-gray-400">
                  {newPostContent.length}/500 caracteres
                </div>
                <button
                  onClick={handleCreatePost}
                  disabled={!newPostContent.trim() || isCreatingPost}
                  className="glass-item px-4 py-2 text-sm font-medium text-white 
                           bg-gradient-to-r from-blue-500/20 to-purple-600/20 
                           border border-white/10 hover:border-white/20
                           hover:from-blue-500/30 hover:to-purple-600/30
                           disabled:opacity-50 disabled:cursor-not-allowed
                           transition-all duration-200 backdrop-blur-xl
                           shadow-lg hover:shadow-xl"
                >
                  {isCreatingPost ? (
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 border border-white/30 border-t-white rounded-full animate-spin"></div>
                      Publicando...
                    </div>
                  ) : (
                    'Publicar'
                  )}
                </button>
              </div>
            </div>

            {/* Posts existentes */}
            {postsLoading ? (
              <div className="glass-card p-8 text-center">
                <div className="w-8 h-8 border border-white/30 border-t-white rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-400">Cargando posts...</p>
              </div>
            ) : realPosts.length === 0 ? (
              <div className="glass-card p-8 text-center">
                <p className="text-gray-400">No hay posts aún. ¡Sé el primero en publicar algo!</p>
              </div>
            ) : (
              realPosts.map((post) => (
                <div key={post.id} className="glass-card p-4">
                  {/* Header del post */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="w-10 h-10 ring-2 ring-white/20">
                        <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white text-sm">
                          {post.author.name.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h4 className={`font-bold text-sm ${getUserColor(post.author.name)}`}>{post.author.name}</h4>
                        <p className="text-gray-400 text-xs">@{post.author.username || 'usuario'} • {formatTimeAgo(post.createdAt)}</p>
                      </div>
                    </div>
                    {/* Botón para eliminar post (solo si es del usuario actual) */}
                    {user && post.author.id === user.id && (
                      <button
                        onClick={() => handleDeletePost(post.id)}
                        className="text-gray-400 hover:text-red-400 transition-colors h-8 w-8 p-0 flex items-center justify-center rounded-full hover:bg-red-500/10"
                        title="Eliminar post"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Contenido del post */}
                  <p className="text-gray-300 mb-4 leading-relaxed">{post.content}</p>

                  {/* Acciones del post */}
                  <div className="flex items-center justify-between pt-3 border-t border-white/10">
                    <div className="flex items-center gap-6">
                      <button 
                        onClick={() => toggleLike(post.id)}
                        className="flex items-center gap-2 text-gray-400 hover:text-red-400 transition-colors"
                      >
                        <Heart className="w-4 h-4" />
                        <span className="text-sm">{post.likesCount}</span>
                      </button>
                      <button 
                        onClick={() => toggleComments(post.id)}
                        className="flex items-center gap-2 text-gray-400 hover:text-blue-400 transition-colors">
                        <MessageSquare className="w-4 h-4" />
                        <span className="text-sm">{expandedComments.has(post.id) ? '2' : '2'}</span>
                      </button>
                      <button className="flex items-center gap-2 text-gray-400 hover:text-green-400 transition-colors">
                        <Share className="w-4 h-4" />
                        <span className="text-sm">0</span>
                      </button>
                    </div>
                  </div>

                  {/* Sección de comentarios */}
                  {expandedComments.has(post.id) && (
                    <div className="mt-4 pt-4 border-t border-white/10 space-y-3">
                      {/* Comentarios de muestra */}
                      <div className="space-y-2">
                        <div className="glass-item p-3 bg-white/5">
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-xs font-bold text-blue-400">ana_garcia</span>
                            <span className="text-gray-400 text-xs">hace 5 min</span>
                          </div>
                          <p className="text-gray-300 text-sm">¡Excelente post! Me parece muy interesante.</p>
                        </div>
                        <div className="glass-item p-3 bg-white/5">
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-xs font-bold text-green-400">carlos_dev</span>
                            <span className="text-gray-400 text-xs">hace 2 min</span>
                          </div>
                          <p className="text-gray-300 text-sm">Totalmente de acuerdo 👍</p>
                        </div>
                      </div>
                      
                      {/* Input para nuevo comentario */}
                      <div className="flex gap-2 mt-3">
                        <Input
                          value={commentInputs[post.id] || ''}
                          onChange={(e) => handleCommentInputChange(post.id, e.target.value)}
                          placeholder="Escribe un comentario..."
                          className="flex-1 bg-white/5 border-white/10 text-white placeholder:text-gray-400 focus:border-cyan-400/40"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                              e.preventDefault()
                              handleSendComment(post.id)
                            }
                          }}
                        />
                        <button
                          onClick={() => handleSendComment(post.id)}
                          className="glass-item px-3 py-2 text-cyan-400 hover:text-white transition-colors"
                        >
                          <Send className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Columna Derecha - Sticky */}
        <div className="col-span-2 sticky top-2 h-fit space-y-3">
          {/* Perfil de Usuario con botón de salir */}
          <div className="glass-card p-3 relative">
            <div className="absolute top-2 right-2 flex gap-1">
              <button 
                onClick={() => router.push('/admin/codes')}
                className="p-1 hover:bg-white/10 rounded-lg transition-colors group"
                title="Administrar Códigos"
              >
                <Settings className="w-4 h-4 text-gray-400 group-hover:text-blue-400" />
              </button>
              <button 
                onClick={logout}
                className="p-1 hover:bg-white/10 rounded-lg transition-colors group"
                title="Cerrar Sesión"
              >
                <LogOut className="w-4 h-4 text-gray-400 group-hover:text-red-400" />
              </button>
            </div>
            <div className="flex flex-col items-center text-center pt-2">
              <div className="relative">
                <Avatar className="w-12 h-12 mb-2 ring-2 ring-blue-400/30">
                  <AvatarImage src={user?.avatar || "/placeholder-user.svg"} />
                  <AvatarFallback className="bg-blue-500/20 text-white text-sm">
                    {user?.displayName?.charAt(0).toUpperCase() || user?.username?.charAt(0).toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>
                <button
                  onClick={() => setIsEditProfileOpen(true)}
                  className="absolute -bottom-1 -right-1 bg-blue-500/20 hover:bg-blue-500/30 border border-blue-400/30 rounded-full p-1 transition-colors"
                  title="Editar perfil"
                >
                  <Edit className="w-3 h-3 text-blue-400" />
                </button>
              </div>
              <h3 className="text-white font-bold text-sm">
                {user?.displayName || user?.username || 'Usuario'}
              </h3>
              <p className="text-gray-300 text-xs mt-1">
                {user?.bio || 'Nuevo en la plataforma'}
              </p>
            </div>
          </div>

          {/* Correos - Movido aquí */}
          <div className="glass-card p-3">
            <div className="flex items-center gap-2 mb-3">
              <Mail className="w-4 h-4 text-green-400" />
              <h3 className="text-white font-medium text-sm">Correos</h3>
            </div>
            <ScrollArea className="h-32">
              <div className="space-y-2">
                {emails.map((email, index) => (
                  <div key={index} className="glass-item p-2 cursor-pointer hover:bg-white/5 transition-all">
                    <div className="flex justify-between items-start mb-1">
                      <span className="text-white text-xs font-medium truncate">{email.from}</span>
                      <span className="text-gray-400 text-xs ml-2">{email.time}</span>
                    </div>
                    <p className="text-gray-300 text-xs font-medium mb-1 truncate">{email.subject}</p>
                    <p className="text-gray-400 text-xs truncate">{email.preview}</p>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>

          {/* Chat Global */}
          <div className="glass-card p-3 flex flex-col h-96">
            <div className="flex items-center gap-2 mb-3">
              <MessageCircle className="w-4 h-4 text-cyan-400" />
              <h3 className="text-white font-medium text-sm">Chat Global</h3>
            </div>

            {/* Botón para ir a mensajes nuevos */}
            {showNewMessagesButton && (
              <div className="mb-3 flex justify-center">
                <button
                  onClick={() => {
                    scrollToBottom()
                  }}
                  className="glass-item px-4 py-2 bg-gradient-to-r from-cyan-500/30 to-blue-500/30 
                           hover:from-cyan-500/40 hover:to-blue-500/40
                           border-2 border-cyan-400/50 hover:border-cyan-400/70
                           text-white font-medium text-sm transition-all duration-300 backdrop-blur-lg
                           flex items-center gap-2 shadow-lg shadow-cyan-500/20
                           animate-bounce hover:animate-none"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>
                    {newMessagesCount > 0 ? `${newMessagesCount} mensaje${newMessagesCount > 1 ? 's' : ''} nuevo${newMessagesCount > 1 ? 's' : ''}` : 'Mensajes nuevos'}
                  </span>
                  {newMessagesCount > 0 && (
                    <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full min-w-[20px] h-5 flex items-center justify-center">
                      {Math.min(newMessagesCount, 99)}
                    </span>
                  )}
                  <span className="text-cyan-300">↓</span>
                </button>
              </div>
            )}

            <ScrollArea className="flex-1 mb-3" ref={chatScrollRef}>
              <div className="space-y-2">
                {messagesLoading ? (
                  <div className="glass-item p-2 text-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-cyan-400 mx-auto mb-2"></div>
                    <p className="text-gray-400 text-xs">Cargando mensajes...</p>
                  </div>
                ) : (
                  messages.map((msg) => (
                    <div key={msg.id} className="glass-item p-2">
                      <div className="flex justify-between items-center mb-1">
                        <span className={`text-xs font-bold ${getUserColor(msg.author.username || 'usuario')}`}>
                          {msg.author.displayName || msg.author.username || 'Usuario'}
                        </span>
                        <span className="text-gray-400 text-xs">
                          {new Date(msg.createdAt).toLocaleTimeString("es-ES", { 
                            hour: "2-digit", 
                            minute: "2-digit" 
                          })}
                        </span>
                      </div>
                      <p className="text-gray-300 text-xs leading-relaxed">{msg.content}</p>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>

            <div className="flex gap-2">
              <Input
                value={chatMessage}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setChatMessage(e.target.value)}
                placeholder="Escribe un mensaje..."
                className="flex-1 bg-white/5 border-white/10 text-white placeholder:text-gray-400 focus:border-cyan-400/50 text-xs h-8"
                onKeyPress={(e: React.KeyboardEvent<HTMLInputElement>) => e.key === "Enter" && !sending && handleSendMessage()}
                disabled={sending}
              />
              <button
                onClick={handleSendMessage}
                disabled={sending || !chatMessage.trim()}
                className="glass-item h-8 w-8 p-0 bg-cyan-500/20 hover:bg-cyan-500/30 
                         border border-cyan-400/30 hover:border-cyan-400/50
                         text-white transition-all duration-200 backdrop-blur-lg
                         flex items-center justify-center
                         disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {sending ? (
                  <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-cyan-400"></div>
                ) : (
                  <Send className="w-3 h-3" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Edit Profile Modal */}
      <EditProfileModal 
        isOpen={isEditProfileOpen} 
        onClose={() => setIsEditProfileOpen(false)}
        onProfileUpdated={() => {
          // El modal se encarga de actualizar los datos internamente
          setIsEditProfileOpen(false);
        }}
      />
    </div>
  )
}
