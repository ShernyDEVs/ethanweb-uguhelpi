"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "../../hooks/useAuth"
import { Button } from "../../../components/ui/button"
import { Input } from "../../../components/ui/input"
import { Eye, EyeOff } from "lucide-react"
import Image from "next/image"

interface Particle {
  id: number
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  color: string
  size: number
}

interface FloatingShape {
  id: number
  x: number
  y: number
  vx: number
  vy: number
  size: number
  color: string
  type: "circle" | "square"
  particles: Particle[]
  rotation: number
  rotationSpeed: number
  bounce: number
  minSpeed: number
}

// Función helper para roundRect compatible (agregar al inicio del componente)
const drawRoundRect = (ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) => {
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.lineTo(x + width - radius, y)
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius)
  ctx.lineTo(x + width, y + height - radius)
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
  ctx.lineTo(x + radius, y + height)
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius)
  ctx.lineTo(x, y + radius)
  ctx.quadraticCurveTo(x, y, x + radius, y)
  ctx.closePath()
}

const colors = ["#8b5cf6", "#06b6d4", "#ec4899", "#10b981", "#f59e0b", "#ff6b6b", "#ffffff", "#ffd700"]

export default function LoginPage() {
  const router = useRouter()
  const { login, loading: authLoading } = useAuth()
  
  // Estados del formulario
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  
  const [showPassword, setShowPassword] = useState(false)
  const [currentTime, setCurrentTime] = useState("")
  const [currentDate, setCurrentDate] = useState("")
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const shapesRef = useRef<FloatingShape[]>([])
  const animationRef = useRef<number | null>(null)
  const mousePosRef = useRef({ x: 0, y: 0 })

  // actualiuzar la hora y la fecha cada segundo uwu (es para el reloj de la pantalla de login, tiempo para lima peru, por si acaso, en colombia es igual creoxd)
  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      const peruTime = new Date(now.toLocaleString("en-US", { timeZone: "America/Lima" }))
      setCurrentTime(
        peruTime.toLocaleTimeString("es-PE", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        }),
      )
      setCurrentDate(
        peruTime.toLocaleDateString("es-PE", {
          weekday: "short",
          day: "numeric",
          month: "short",
        }),
      )
    }

    updateTime()
    const interval = setInterval(updateTime, 1000)
    return () => clearInterval(interval)
  }, [])

  // Track mouse position using ref
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mousePosRef.current = { x: e.clientX, y: e.clientY }
    }

    window.addEventListener("mousemove", handleMouseMove)
    return () => window.removeEventListener("mousemove", handleMouseMove)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Initialize shapes
    const initShapes = () => {
      shapesRef.current = []
      for (let i = 0; i < 8; i++) {
        const size = Math.random() * 15 + 18
        const minSpeed = 0.3
        shapesRef.current.push({
          id: i,
          x: Math.random() * (window.innerWidth - size * 2) + size,
          y: Math.random() * (window.innerHeight - size * 2) + size,
          vx: (Math.random() - 0.5) * 3,
          vy: (Math.random() - 0.5) * 3,
          size,
          color: colors[Math.floor(Math.random() * colors.length)],
          type: Math.random() > 0.5 ? "circle" : "square",
          particles: [],
          rotation: 0,
          rotationSpeed: (Math.random() - 0.5) * 0.04,
          bounce: 0.85,
          minSpeed,
        })
      }
    }

    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
      initShapes()
    }

    resizeCanvas()
    window.addEventListener("resize", resizeCanvas)

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      shapesRef.current.forEach((shape) => {
        // Mouse interaction - usar mousePosRef.current para obtener la posición actualizada
        const mousePos = mousePosRef.current
        const mouseDistance = Math.sqrt((shape.x - mousePos.x) ** 2 + (shape.y - mousePos.y) ** 2)
        const mouseInfluenceRadius = 120

        if (mouseDistance < mouseInfluenceRadius && mouseDistance > 0) {
          const mouseForce = (mouseInfluenceRadius - mouseDistance) / mouseInfluenceRadius
          const mouseAngle = Math.atan2(shape.y - mousePos.y, shape.x - mousePos.x)
          const pushStrength = mouseForce * 0.5

          shape.vx += Math.cos(mouseAngle) * pushStrength
          shape.vy += Math.sin(mouseAngle) * pushStrength
          shape.rotationSpeed += (Math.random() - 0.5) * 0.01
        }

        // Update position
        shape.x += shape.vx
        shape.y += shape.vy
        shape.rotation += shape.rotationSpeed

        // Bounce off walls
        if (shape.x <= shape.size || shape.x >= canvas.width - shape.size) {
          shape.vx = -shape.vx * shape.bounce
          shape.x = Math.max(shape.size, Math.min(canvas.width - shape.size, shape.x))
          shape.rotationSpeed += (Math.random() - 0.5) * 0.03
        }
        if (shape.y <= shape.size || shape.y >= canvas.height - shape.size) {
          shape.vy = -shape.vy * shape.bounce
          shape.y = Math.max(shape.size, Math.min(canvas.height - shape.size, shape.y))
          shape.rotationSpeed += (Math.random() - 0.5) * 0.03
        }

        // Apply friction but maintain minimum speed
        shape.vx *= 0.9995
        shape.vy *= 0.9995

        // Ensure minimum speed
        const currentSpeed = Math.sqrt(shape.vx ** 2 + shape.vy ** 2)
        if (currentSpeed < shape.minSpeed) {
          const angle = Math.atan2(shape.vy, shape.vx)
          shape.vx = Math.cos(angle) * shape.minSpeed
          shape.vy = Math.sin(angle) * shape.minSpeed
        }

        // Add occasional random impulse
        if (Math.random() < 0.002) {
          shape.vx += (Math.random() - 0.5) * 0.5
          shape.vy += (Math.random() - 0.5) * 0.5
        }

        shape.rotationSpeed *= 0.998

        // Emit particles
        const speed = Math.sqrt(shape.vx ** 2 + shape.vy ** 2)
        const particleChance = Math.min(0.15, 0.05 + speed * 0.02)

        if (Math.random() < particleChance) {
          const angle = Math.random() * Math.PI * 2
          const distance = shape.size * 0.8
          shape.particles.push({
            id: Date.now() + Math.random(),
            x: shape.x + Math.cos(angle) * distance,
            y: shape.y + Math.sin(angle) * distance,
            vx: Math.cos(angle) * 2 + shape.vx * 0.2,
            vy: Math.sin(angle) * 2 + shape.vy * 0.2,
            life: 120,
            maxLife: 120,
            color: shape.color,
            size: Math.random() * 2.5 + 1,
          })
        }

        // Update particles
        shape.particles = shape.particles
          .map((particle) => ({
            ...particle,
            x: particle.x + particle.vx,
            y: particle.y + particle.vy,
            vx: particle.vx * 0.97,
            vy: particle.vy * 0.97,
            life: particle.life - 1,
          }))
          .filter((particle) => particle.life > 0)

        // Draw shape with enhanced glow
        ctx.save()

        // Multiple glow layers
        for (let i = 0; i < 3; i++) {
          ctx.save()
          ctx.shadowBlur = 35 - i * 8
          ctx.shadowColor = shape.color
          ctx.globalAlpha = 0.4 - i * 0.1

          ctx.translate(shape.x, shape.y)
          ctx.rotate(shape.rotation)

          const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, shape.size)
          gradient.addColorStop(0, shape.color + "FF")
          gradient.addColorStop(0.6, shape.color + "AA")
          gradient.addColorStop(1, shape.color + "22")
          ctx.fillStyle = gradient

          if (shape.type === "circle") {
            ctx.beginPath()
            ctx.arc(0, 0, shape.size, 0, Math.PI * 2)
            ctx.fill()
          } else {
            const radius = shape.size * 0.25
            // ctx.roundRect(-shape.size, -shape.size, shape.size * 2, shape.size * 2, radius)
            drawRoundRect(ctx, -shape.size, -shape.size, shape.size * 2, shape.size * 2, radius)
            ctx.fill()
          }

          ctx.restore()
        }

        // Draw bright center
        ctx.save()
        ctx.translate(shape.x, shape.y)
        ctx.rotate(shape.rotation)
        ctx.globalAlpha = 0.95
        ctx.fillStyle = shape.color
        ctx.shadowBlur = 20
        ctx.shadowColor = shape.color

        if (shape.type === "circle") {
          ctx.beginPath()
          ctx.arc(0, 0, shape.size * 0.35, 0, Math.PI * 2)
          ctx.fill()
        } else {
          const innerSize = shape.size * 0.35
          const radius = innerSize * 0.4
          // ctx.roundRect(-innerSize, -innerSize, innerSize * 2, innerSize * 2, radius)
          drawRoundRect(ctx, -innerSize, -innerSize, innerSize * 2, innerSize * 2, radius)
          ctx.fill()
        }

        ctx.restore()

        // Draw particles
        shape.particles.forEach((particle) => {
          ctx.save()
          ctx.globalAlpha = (particle.life / particle.maxLife) * 0.8
          ctx.fillStyle = particle.color
          ctx.shadowBlur = 12
          ctx.shadowColor = particle.color
          ctx.beginPath()
          ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2)
          ctx.fill()
          ctx.restore()
        })
      })

      animationRef.current = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      window.removeEventListener("resize", resizeCanvas)
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [])

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return

    const clickX = e.clientX - rect.left
    const clickY = e.clientY - rect.top

    shapesRef.current.forEach((shape) => {
      const distance = Math.sqrt((shape.x - clickX) ** 2 + (shape.y - clickY) ** 2)

      if (distance < shape.size + 100) {
        const angle = Math.atan2(shape.y - clickY, shape.x - clickY)
        const force = 12

        // Add impulse
        shape.vx += Math.cos(angle) * force
        shape.vy += Math.sin(angle) * force
        shape.rotationSpeed += (Math.random() - 0.5) * 0.15

        // Particle explosion
        for (let i = 0; i < 25; i++) {
          const particleAngle = (Math.PI * 2 * i) / 25
          shape.particles.push({
            id: Date.now() + Math.random() + i,
            x: shape.x,
            y: shape.y,
            vx: Math.cos(particleAngle) * 8,
            vy: Math.sin(particleAngle) * 8,
            life: 100,
            maxLife: 100,
            color: shape.color,
            size: Math.random() * 4 + 2,
          })
        }
      }
    })
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!username || !password) {
      setError("Por favor completa todos los campos")
      return
    }

    setIsLoading(true)
    setError("")

    try {
      const result = await login(username, password)
      
      if (result.success) {
        router.push('/dashboard')
      } else {
        setError(result.error || "Error al iniciar sesión")
      }
    } catch {
      setError("Error de conexión")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-black via-slate-900 via-emerald-900 to-indigo-900">
      {/* Animated Canvas Background */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 cursor-pointer"
        onClick={handleCanvasClick}
        style={{ zIndex: 1 }}
      />

      {/* Logo - Top Left Corner */}
      <div className="absolute top-6 left-6 z-20 flex items-center space-x-3">
        <div className="w-10 h-10 bg-white/10 backdrop-blur-xl rounded-lg border border-white/20 flex items-center justify-center">
          <Image
            src="/images/logo.png"
            alt="ShernyDev Logo"
            width={24}
            height={24}
            className="object-contain"
          />
        </div>
        <span className="text-white/90 font-light text-lg tracking-wide">ShernyDev</span>
      </div>

      {/* Login Form - No Container */}
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center p-4">
        {/* Time */}
        <div className="mb-8 text-center">
          <p className="text-7xl text-white/95 tracking-[0.05em] font-thin" style={{ fontFamily: 'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif' }}>{currentTime}</p>
          <p className="text-lg font-extralight text-white/70 tracking-wide mt-3">{currentDate}</p>
        </div>

        {/* Login Title */}
        <div className="mb-6"></div>

        {/* Ingresar */}
        <div className="mb-8">
          <p className="text-2xl font-extralight text-white/75 tracking-wide">Hola de nuevo c:</p>
        </div>

        {/* Form Fields - No Container */}
        <form onSubmit={handleLogin} className="w-80 space-y-8">
          {/* Mostrar error */}
          {error && (
            <div className="text-red-400 text-sm text-center bg-red-500/10 border border-red-500/20 rounded-lg p-3">
              {error}
            </div>
          )}
          
          {/* Usuario */}
          <div className="group">
            <p className="text-white/80 text-sm mb-3 font-extralight tracking-wide transition-colors group-focus-within:text-white/95 text-center">
              usuario
            </p>
            <Input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-white/[0.03] backdrop-blur-xl border border-white/[0.08] rounded-2xl px-6 py-4 text-white/90 placeholder:text-white/30 focus:border-white/20 focus:bg-white/[0.05] focus:ring-0 text-lg font-extralight tracking-wide transition-all duration-300 text-center"
              placeholder="tu_username"
              required
            />
          </div>

          {/* Contraseña */}
          <div className="group">
            <p className="text-white/80 text-sm mb-3 font-extralight tracking-wide transition-colors group-focus-within:text-white/95 text-center">
              contraseña
            </p>
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white/[0.03] backdrop-blur-xl border border-white/[0.08] rounded-2xl px-6 py-4 pr-12 text-white/90 placeholder:text-white/30 focus:border-white/20 focus:bg-white/[0.05] focus:ring-0 text-lg font-extralight tracking-wide transition-all duration-300 text-center"
                placeholder="••••••••"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white/40 hover:text-white/70 transition-colors duration-200"
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {/* Login Button */}
          <div className="pt-6">
            <Button
              type="submit"
              disabled={isLoading || authLoading}
              className="w-full bg-white/[0.08] hover:bg-white/[0.12] backdrop-blur-xl text-white/90 border border-white/[0.1] hover:border-white/[0.2] rounded-2xl py-4 text-lg font-extralight tracking-wide transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? "Iniciando..." : "Iniciar Sesión"}
            </Button>
          </div>
        </form>

        {/* Register Link fuera del formulario */}
        <div className="pt-6 text-center">
          <button 
            onClick={() => router.push("/register")}
            className="text-white/50 hover:text-white/75 text-sm font-extralight tracking-wide transition-colors duration-300"
          >
            Registrarse
          </button>
        </div>
      </div>
    </div>
  )
}
