'use client'

import { useState, useEffect } from 'react'
import { Badge } from '../../../components/ui/badge'

interface ConnectionStatusProps {
  className?: string
}

export function ConnectionStatus({ className }: ConnectionStatusProps) {
  const [isOnline, setIsOnline] = useState(true)
  const [lastCheck, setLastCheck] = useState<Date>(new Date())

  const checkConnection = async () => {
    try {
      // Verificar si podemos hacer una consulta simple a la API
      const response = await fetch('/api/posts', {
        method: 'HEAD', // Solo verificar si responde
        credentials: 'include'
      })
      
      if (response.status === 503) {
        // El servidor responde pero la BD está offline
        setIsOnline(false)
      } else {
        setIsOnline(true)
      }
    } catch {
      // No hay conexión al servidor
      setIsOnline(false)
    }
    setLastCheck(new Date())
  }

  useEffect(() => {
    // Verificar conexión cada 30 segundos
    const interval = setInterval(checkConnection, 30000)
    
    // Verificar al montar el componente
    checkConnection()
    
    return () => clearInterval(interval)
  }, [])

  return (
    <div className={className}>
      <Badge 
        variant={isOnline ? "default" : "destructive"}
        className="text-xs"
      >
        {isOnline ? "🟢 Online" : "🔴 Offline"}
      </Badge>
      <span className="text-xs text-muted-foreground ml-2">
        {lastCheck.toLocaleTimeString()}
      </span>
    </div>
  )
}
