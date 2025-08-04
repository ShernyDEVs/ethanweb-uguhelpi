'use client'

import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../../../hooks/useAuth'
import { useRouter } from 'next/navigation'
import AdminAccess from '../admin-access'
import { 
  ArrowLeft, 
  Plus, 
  RefreshCw, 
  Copy, 
  Trash2, 
  Shield, 
  BarChart3,
  Users,
  CheckCircle2,
  Clock,
  Sparkles,
  Key
} from 'lucide-react'

interface InvitationCode {
  id: number
  code: string
  isUsed: boolean
  createdAt: string
}

interface Stats {
  total: number
  used: number
  available: number
}

export default function AdminCodesPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [hasAdminAccess, setHasAdminAccess] = useState(false)
  const [checkingAccess, setCheckingAccess] = useState(true)
  const [codes, setCodes] = useState<InvitationCode[]>([])
  const [stats, setStats] = useState<Stats>({ total: 0, used: 0, available: 0 })
  const [quantity, setQuantity] = useState(1)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [copiedId, setCopiedId] = useState<number | null>(null)

  // Verificar si ya tiene acceso admin
  useEffect(() => {
    const checkAdminAccess = async () => {
      try {
        const response = await fetch('/api/admin/invitation-codes')
        if (response.ok) {
          setHasAdminAccess(true)
          // Si tiene acceso, cargar los códigos inmediatamente
          const data = await response.json()
          setCodes(data.codes)
          setStats(data.stats)
          setIsLoading(false)
        } else {
          // No tiene acceso admin, mostrar pantalla de acceso
          setHasAdminAccess(false)
          setIsLoading(false)
        }
      } catch (error) {
        console.log('Error verificando acceso admin:', error)
        setHasAdminAccess(false)
        setIsLoading(false)
      } finally {
        setCheckingAccess(false)
      }
    }

    if (user) {
      checkAdminAccess()
    } else {
      setCheckingAccess(false)
    }
  }, [user])

  const handleAdminAccess = () => {
    setHasAdminAccess(true)
    fetchCodes()
  }

  const fetchCodes = useCallback(async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/admin/invitation-codes')
      const data = await response.json()
      
      if (response.ok) {
        setCodes(data.codes)
        setStats(data.stats)
      } else {
        console.error('Error fetching codes:', data.error)
        // Si no tiene acceso, redirigir a pantalla de acceso
        if (response.status === 403) {
          setHasAdminAccess(false)
        }
      }
    } catch (error) {
      console.error('Error fetching codes:', error)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const generateCodes = async () => {
    if (quantity < 1 || quantity > 50) return

    setIsGenerating(true)
    try {
      const response = await fetch('/api/admin/invitation-codes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity })
      })

      if (response.ok) {
        await fetchCodes()
        setQuantity(1)
      }
    } catch (error) {
      console.error('Error generating codes:', error)
    } finally {
      setIsGenerating(false)
    }
  }

  const copyToClipboard = async (code: string, id: number) => {
    try {
      await navigator.clipboard.writeText(code)
      setCopiedId(id)
      setTimeout(() => setCopiedId(null), 2000)
    } catch (error) {
      console.error('Error copying:', error)
    }
  }

  const deleteCode = async (id: number) => {
    try {
      const response = await fetch(`/api/admin/invitation-codes/${id}`, {
        method: 'DELETE'
      })
      
      if (response.ok) {
        await fetchCodes()
      }
    } catch (error) {
      console.error('Error deleting code:', error)
    }
  }

  if (loading || checkingAccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-slate-900 to-blue-950 flex items-center justify-center">
        <div className="glass-card p-8 flex flex-col items-center gap-4">
          <div className="relative">
            <div className="w-12 h-12 border-4 border-blue-500/30 rounded-full animate-spin border-t-blue-400"></div>
            <Shield className="w-6 h-6 text-blue-400 absolute inset-0 m-auto" />
          </div>
          <p className="text-gray-300">Verificando acceso...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-slate-900 to-blue-950 flex items-center justify-center">
        <div className="glass-card p-8 text-center">
          <Shield className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-white mb-2">Acceso Denegado</h1>
          <p className="text-gray-400">Debes iniciar sesión para acceder.</p>
        </div>
      </div>
    )
  }

  if (!hasAdminAccess) {
    return <AdminAccess onAccess={handleAdminAccess} />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-slate-900 to-blue-950 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.push('/dashboard')}
                className="p-2 hover:bg-white/10 rounded-xl transition-colors group"
              >
                <ArrowLeft className="w-5 h-5 text-gray-400 group-hover:text-white" />
              </button>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-gradient-to-br from-blue-500/20 to-purple-600/20 rounded-xl">
                  <Key className="w-6 h-6 text-blue-400" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-white">Panel de Administración</h1>
                  <p className="text-gray-400">Gestiona códigos de invitación</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={fetchCodes}
                disabled={isLoading}
                className="p-2 hover:bg-white/10 rounded-xl transition-colors group"
              >
                <RefreshCw className={`w-5 h-5 text-gray-400 group-hover:text-white ${isLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>
        </div>

        {/* Estadísticas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-card p-6 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent"></div>
            <div className="relative">
              <div className="flex items-center justify-between mb-2">
                <BarChart3 className="w-8 h-8 text-blue-400" />
                <div className="px-2 py-1 bg-blue-500/20 text-blue-300 text-xs font-medium rounded-full">
                  Total
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-3xl font-bold text-white">{stats.total}</p>
                <p className="text-gray-400 text-sm">Códigos generados</p>
              </div>
            </div>
          </div>

          <div className="glass-card p-6 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 to-transparent"></div>
            <div className="relative">
              <div className="flex items-center justify-between mb-2">
                <CheckCircle2 className="w-8 h-8 text-red-400" />
                <div className="px-2 py-1 bg-red-500/20 text-red-300 text-xs font-medium rounded-full">
                  Usados
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-3xl font-bold text-white">{stats.used}</p>
                <p className="text-gray-400 text-sm">Códigos utilizados</p>
              </div>
            </div>
          </div>

          <div className="glass-card p-6 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-transparent"></div>
            <div className="relative">
              <div className="flex items-center justify-between mb-2">
                <Users className="w-8 h-8 text-green-400" />
                <div className="px-2 py-1 bg-green-500/20 text-green-300 text-xs font-medium rounded-full">
                  Disponibles
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-3xl font-bold text-white">{stats.available}</p>
                <p className="text-gray-400 text-sm">Códigos disponibles</p>
              </div>
            </div>
          </div>
        </div>

        {/* Generar Códigos */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-gradient-to-br from-purple-500/20 to-pink-600/20 rounded-lg">
              <Sparkles className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white">Generar Nuevos Códigos</h2>
              <p className="text-gray-400 text-sm">Crea códigos únicos para nuevos usuarios</p>
            </div>
          </div>
          
          <div className="flex items-end gap-4 max-w-md">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Cantidad
              </label>
              <input
                type="number"
                min={1}
                max={50}
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-500 focus:border-blue-400/50 focus:bg-white/10 transition-all"
                placeholder="Ej: 5"
              />
            </div>
            <button
              onClick={generateCodes}
              disabled={isGenerating || quantity < 1 || quantity > 50}
              className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-medium transition-all flex items-center gap-2 shadow-lg"
            >
              {isGenerating ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Generando...
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  Generar
                </>
              )}
            </button>
          </div>
        </div>

        {/* Lista de Códigos */}
        <div className="glass-card">
          <div className="p-6 border-b border-white/10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-cyan-500/20 to-blue-600/20 rounded-lg">
                  <Key className="w-5 h-5 text-cyan-400" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-white">Códigos de Invitación</h2>
                  <p className="text-gray-400 text-sm">{codes.length} códigos en total</p>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <div className="relative mb-4">
                  <div className="w-12 h-12 border-4 border-blue-500/30 rounded-full animate-spin border-t-blue-400"></div>
                  <Clock className="w-6 h-6 text-blue-400 absolute inset-0 m-auto" />
                </div>
                <p className="text-gray-400">Cargando códigos...</p>
              </div>
            ) : codes.length === 0 ? (
              <div className="text-center py-12">
                <div className="p-4 bg-gray-500/10 rounded-full w-fit mx-auto mb-4">
                  <Key className="w-8 h-8 text-gray-400" />
                </div>
                <p className="text-gray-400 text-lg">No hay códigos generados</p>
                <p className="text-gray-500 text-sm mt-1">Genera tu primer código para comenzar</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {codes.map((code) => (
                  <div
                    key={code.id}
                    className="glass-item p-4 rounded-xl border border-white/10 hover:border-white/20 transition-all group"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-lg ${
                          code.isUsed 
                            ? 'bg-red-500/20 border border-red-500/30' 
                            : 'bg-green-500/20 border border-green-500/30'
                        }`}>
                          {code.isUsed ? (
                            <CheckCircle2 className="w-5 h-5 text-red-400" />
                          ) : (
                            <Key className="w-5 h-5 text-green-400" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-3 mb-1">
                            <code className="text-lg font-mono font-bold text-white bg-white/10 px-3 py-1 rounded-lg border border-white/20">
                              {code.code}
                            </code>
                            <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                              code.isUsed 
                                ? 'bg-red-500/20 text-red-300 border border-red-500/30' 
                                : 'bg-green-500/20 text-green-300 border border-green-500/30'
                            }`}>
                              {code.isUsed ? 'Usado' : 'Disponible'}
                            </div>
                          </div>
                          <p className="text-gray-400 text-sm">
                            Creado el {new Date(code.createdAt).toLocaleString('es-ES')}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => copyToClipboard(code.code, code.id)}
                          className="p-2 hover:bg-blue-500/20 text-blue-400 hover:text-blue-300 rounded-lg transition-colors"
                          title="Copiar código"
                        >
                          {copiedId === code.id ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                        {!code.isUsed && (
                          <button
                            onClick={() => deleteCode(code.id)}
                            className="p-2 hover:bg-red-500/20 text-red-400 hover:text-red-300 rounded-lg transition-colors"
                            title="Eliminar código"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
