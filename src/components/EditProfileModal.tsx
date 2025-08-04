"use client"

import React, { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../../components/ui/dialog"
import { Button } from "../../components/ui/button"
import { Input } from "../../components/ui/input"
import { Textarea } from "../../components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "../../components/ui/avatar"
import { Camera, Loader2, Save, X } from "lucide-react"
import { useProfile } from '../hooks/useProfile'
import { useAuth } from '../hooks/useAuth'

interface EditProfileModalProps {
  isOpen: boolean
  onClose: () => void
  onProfileUpdated: () => void
}

export function EditProfileModal({ isOpen, onClose, onProfileUpdated }: EditProfileModalProps) {
  const { user } = useAuth()
  const { updating, updateProfile } = useProfile()
  
  const [formData, setFormData] = useState({
    displayName: '',
    bio: '',
    avatar: ''
  })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  // Inicializar formulario con datos del usuario
  useEffect(() => {
    if (user && isOpen) {
      setFormData({
        displayName: user.displayName || '',
        bio: user.bio || '',
        avatar: user.avatar || ''
      })
      setError('')
      setSuccess(false)
    }
  }, [user, isOpen])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    
    if (formData.displayName.length > 50) {
      setError('El nombre no puede tener más de 50 caracteres')
      return
    }
    
    if (formData.bio.length > 500) {
      setError('La biografía no puede tener más de 500 caracteres')
      return
    }

    const result = await updateProfile(formData)
    
    if (result.success) {
      setSuccess(true)
      onProfileUpdated()
      setTimeout(() => {
        onClose()
        setSuccess(false)
      }, 1500)
    } else {
      setError(result.error || 'Error actualizando perfil')
    }
  }

  const handleClose = () => {
    if (!updating) {
      onClose()
      setError('')
      setSuccess(false)
    }
  }

  if (!user) return null

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="bg-black/80 backdrop-blur-xl border-white/10 text-white max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-center">
            Editar Perfil
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Avatar Section */}
          <div className="flex flex-col items-center space-y-3">
            <div className="relative">
              <Avatar className="w-20 h-20 ring-2 ring-blue-400/30">
                <AvatarImage src={formData.avatar || "/placeholder-user.svg"} />
                <AvatarFallback className="bg-blue-500/20 text-white text-xl">
                  {formData.displayName?.charAt(0).toUpperCase() || user.username?.charAt(0).toUpperCase() || 'U'}
                </AvatarFallback>
              </Avatar>
              <Button
                type="button"
                size="sm"
                className="absolute -bottom-2 -right-2 rounded-full w-8 h-8 p-0 bg-blue-500/20 hover:bg-blue-500/30 border border-white/10"
                onClick={() => {
                  // Por ahora solo limpiamos el avatar
                  setFormData(prev => ({ ...prev, avatar: '' }))
                }}
              >
                <Camera className="w-4 h-4" />
              </Button>
            </div>
            <p className="text-xs text-gray-400 text-center">
              Click en el ícono para cambiar avatar<br />
              (Función de upload próximamente)
            </p>
          </div>

          {/* Form Fields */}
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-300 mb-2 block">
                Nombre para mostrar
              </label>
              <Input
                value={formData.displayName}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(prev => ({ ...prev, displayName: e.target.value }))}
                placeholder={user.username || "Tu nombre"}
                className="bg-white/5 border-white/10 text-white placeholder:text-gray-400"
                maxLength={50}
              />
              <p className="text-xs text-gray-400 mt-1">
                {formData.displayName.length}/50 caracteres
              </p>
            </div>

            <div>
              <label className="text-sm text-gray-300 mb-2 block">
                Biografía
              </label>
              <Textarea
                value={formData.bio}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                placeholder="Cuéntanos sobre ti..."
                className="bg-white/5 border-white/10 text-white placeholder:text-gray-400 resize-none"
                rows={3}
                maxLength={500}
              />
              <p className="text-xs text-gray-400 mt-1">
                {formData.bio.length}/500 caracteres
              </p>
            </div>
          </div>

          {/* Error/Success Messages */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          {success && (
            <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-3">
              <p className="text-green-400 text-sm">¡Perfil actualizado exitosamente!</p>
            </div>
          )}

          {/* Buttons */}
          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={updating}
              className="flex-1 bg-transparent border-white/20 text-white hover:bg-white/5"
            >
              <X className="w-4 h-4 mr-2" />
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={updating}
              className="flex-1 bg-blue-500/20 hover:bg-blue-500/30 border border-blue-400/30 text-white"
            >
              {updating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Guardando...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Guardar
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
