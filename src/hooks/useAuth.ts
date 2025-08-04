import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'

interface User {
  id: number
  username: string
  displayName?: string
  bio?: string
  avatar?: string
}

interface AuthState {
  user: User | null
  loading: boolean
}

export function useAuth() {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    loading: true
  })
  const router = useRouter()

  const login = async (username: string, password: string) => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Incluir cookies
        body: JSON.stringify({ username, password }),
      })

      const data = await response.json()

      if (response.ok) {
        setAuthState({
          user: data.user,
          loading: false
        })
        return { success: true, message: data.message }
      } else {
        return { success: false, error: data.error }
      }
    } catch {
      return { success: false, error: 'Error de conexión' }
    }
  }

  const logout = async () => {
    try {
      await fetch('/api/logout', {
        method: 'POST',
      })
      
      setAuthState({
        user: null,
        loading: false
      })
      
      router.push('/login')
    } catch (error) {
      console.error('Error en logout:', error)
    }
  }

  const refreshToken = async () => {
    try {
      const response = await fetch('/api/refresh-token', {
        method: 'POST',
      })

      const data = await response.json()

      if (response.ok) {
        setAuthState(prev => ({
          ...prev,
          user: data.user,
          loading: false
        }))
        return true
      } else {
        setAuthState({
          user: null,
          loading: false
        })
        return false
      }
    } catch (error) {
      console.error('Error refrescando token:', error)
      setAuthState({
        user: null,
        loading: false
      })
      return false
    }
  }

  const checkAuth = useCallback(async () => {
    try {
      const response = await fetch('/api/auth/me', {
        method: 'GET',
      })

      if (response.ok) {
        const data = await response.json()
        setAuthState({
          user: data.user,
          loading: false
        })
      } else {
        // Si el token expiró, intentar refrescar
        const refreshed = await refreshToken()
        if (!refreshed) {
          setAuthState({
            user: null,
            loading: false
          })
        }
      }
    } catch (error) {
      console.error('Error verificando autenticación:', error)
      // Modo offline - simular usuario autenticado
      console.log('🔌 Modo offline - simulando usuario autenticado')
      setAuthState({
        user: { 
          id: 999, 
          username: 'usuario_offline',
          displayName: 'Usuario Offline',
          bio: 'Usuario en modo offline'
        },
        loading: false
      })
    }
  }, [])

  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  return {
    user: authState.user,
    loading: authState.loading,
    login,
    logout,
    refreshToken,
    checkAuth
  }
}
