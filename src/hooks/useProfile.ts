import { useState } from 'react'

interface ProfileData {
  displayName: string
  bio: string
  avatar: string
}

interface UseProfileReturn {
  updating: boolean
  updateProfile: (data: Partial<ProfileData>) => Promise<{ success: boolean; error?: string }>
}

export function useProfile(): UseProfileReturn {
  const [updating, setUpdating] = useState(false)

  const updateProfile = async (data: Partial<ProfileData>) => {
    try {
      setUpdating(true)
      
      const response = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(data)
      })

      const result = await response.json()

      if (response.ok && result.success) {
        return { success: true }
      } else {
        return { success: false, error: result.error || 'Error actualizando perfil' }
      }
    } catch (error) {
      console.error('Error updating profile:', error)
      return { success: false, error: 'Error de conexión' }
    } finally {
      setUpdating(false)
    }
  }

  return {
    updating,
    updateProfile
  }
}
