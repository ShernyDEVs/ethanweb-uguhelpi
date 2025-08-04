"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { Button } from "../../../components/ui/button"
import { Input } from "../../../components/ui/input"
import { Eye, EyeOff, Shield, Key } from "lucide-react"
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
  type: "circle" | "square" | "triangle"
  particles: Particle[]
  rotation: number
  rotationSpeed: number
  bounce: number
  minSpeed: number
  pulsate: number
  pulsateSpeed: number
}

// Función helper para roundRect compatible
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

// Función para dibujar triángulo
const drawTriangle = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number) => {
  ctx.beginPath()
  ctx.moveTo(x, y - size)
  ctx.lineTo(x - size * 0.866, y + size * 0.5)
  ctx.lineTo(x + size * 0.866, y + size * 0.5)
  ctx.closePath()
}

// Colores dramáticos más intensos - rojos, naranjas, morados oscuros, negro
const dramaticColors = [
  "#dc2626", // rojo intenso
  "#7c2d12", // marrón oscuro
  "#b91c1c", // rojo carmesí
  "#ea580c", // naranja ardiente
  "#c2410c", // naranja oscuro
  "#7c1d6f", // morado oscuro
  "#581c87", // violeta profundo
  "#451a03", // marrón muy oscuro
  "#ff0000", // rojo puro
  "#8b0000", // rojo sangre
  "#ff4500", // naranja rojizo
  "#800080"  // púrpura
]

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [currentTime, setCurrentTime] = useState("")
  const [currentDate, setCurrentDate] = useState("")
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [invitationCode, setInvitationCode] = useState("")
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const shapesRef = useRef<FloatingShape[]>([])
  const animationRef = useRef<number | null>(null)
  const mousePosRef = useRef({ x: 0, y: 0 })

  // Update time every second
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

    // Initialize shapes con más variedad
    const initShapes = () => {
      shapesRef.current = []
      for (let i = 0; i < 12; i++) {
        const size = Math.random() * 20 + 15
        const minSpeed = 0.2
        const shapeTypes: ("circle" | "square" | "triangle")[] = ["circle", "square", "triangle"]
        shapesRef.current.push({
          id: i,
          x: Math.random() * (window.innerWidth - size * 2) + size,
          y: Math.random() * (window.innerHeight - size * 2) + size,
          vx: (Math.random() - 0.5) * 2.5,
          vy: (Math.random() - 0.5) * 2.5,
          size,
          color: dramaticColors[Math.floor(Math.random() * dramaticColors.length)],
          type: shapeTypes[Math.floor(Math.random() * shapeTypes.length)],
          particles: [],
          rotation: 0,
          rotationSpeed: (Math.random() - 0.5) * 0.06,
          bounce: 0.8,
          minSpeed,
          pulsate: 0,
          pulsateSpeed: 0.02 + Math.random() * 0.03,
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
        // intreaccion del mouse con más energía, las bolitas, esoxd
        const mousePos = mousePosRef.current
        const mouseDistance = Math.sqrt((shape.x - mousePos.x) ** 2 + (shape.y - mousePos.y) ** 2)
        const mouseInfluenceRadius = 150

        if (mouseDistance < mouseInfluenceRadius && mouseDistance > 0) {
          const mouseForce = (mouseInfluenceRadius - mouseDistance) / mouseInfluenceRadius
          const mouseAngle = Math.atan2(shape.y - mousePos.y, shape.x - mousePos.x)
          const pushStrength = mouseForce * 0.8

          shape.vx += Math.cos(mouseAngle) * pushStrength
          shape.vy += Math.sin(mouseAngle) * pushStrength
          shape.rotationSpeed += (Math.random() - 0.5) * 0.02
          shape.pulsateSpeed += 0.01
        }

        // Update position
        shape.x += shape.vx
        shape.y += shape.vy
        shape.rotation += shape.rotationSpeed
        shape.pulsate += shape.pulsateSpeed

        // Bounce off walls con más energía
        if (shape.x <= shape.size || shape.x >= canvas.width - shape.size) {
          shape.vx = -shape.vx * shape.bounce
          shape.x = Math.max(shape.size, Math.min(canvas.width - shape.size, shape.x))
          shape.rotationSpeed += (Math.random() - 0.5) * 0.05
        }
        if (shape.y <= shape.size || shape.y >= canvas.height - shape.size) {
          shape.vy = -shape.vy * shape.bounce
          shape.y = Math.max(shape.size, Math.min(canvas.height - shape.size, shape.y))
          shape.rotationSpeed += (Math.random() - 0.5) * 0.05
        }

        // Apply friction but maintain minimum speed
        shape.vx *= 0.999
        shape.vy *= 0.999

        // Ensure minimum speed
        const currentSpeed = Math.sqrt(shape.vx ** 2 + shape.vy ** 2)
        if (currentSpeed < shape.minSpeed) {
          const angle = Math.atan2(shape.vy, shape.vx)
          shape.vx = Math.cos(angle) * shape.minSpeed
          shape.vy = Math.sin(angle) * shape.minSpeed
        }

        // Add occasional random impulse más frecuente
        if (Math.random() < 0.005) {
          shape.vx += (Math.random() - 0.5) * 0.8
          shape.vy += (Math.random() - 0.5) * 0.8
        }

        shape.rotationSpeed *= 0.995

        // Emit particles más dramáticos
        const speed = Math.sqrt(shape.vx ** 2 + shape.vy ** 2)
        const particleChance = Math.min(0.2, 0.08 + speed * 0.03)

        if (Math.random() < particleChance) {
          const angle = Math.random() * Math.PI * 2
          const distance = shape.size * 0.9
          shape.particles.push({
            id: Date.now() + Math.random(),
            x: shape.x + Math.cos(angle) * distance,
            y: shape.y + Math.sin(angle) * distance,
            vx: Math.cos(angle) * 3 + shape.vx * 0.3,
            vy: Math.sin(angle) * 3 + shape.vy * 0.3,
            life: 150,
            maxLife: 150,
            color: shape.color,
            size: Math.random() * 3 + 1.5,
          })
        }

        // Update particles
        shape.particles = shape.particles
          .map((particle) => ({
            ...particle,
            x: particle.x + particle.vx,
            y: particle.y + particle.vy,
            vx: particle.vx * 0.96,
            vy: particle.vy * 0.96,
            life: particle.life - 1,
          }))
          .filter((particle) => particle.life > 0)

        // Draw shape with enhanced dramatic glow
        ctx.save()

        const pulsateMultiplier = 1 + Math.sin(shape.pulsate) * 0.3
        const currentSize = shape.size * pulsateMultiplier

        // Multiple intense glow layers
        for (let i = 0; i < 4; i++) {
          ctx.save()
          ctx.shadowBlur = 50 - i * 10
          ctx.shadowColor = shape.color
          ctx.globalAlpha = 0.6 - i * 0.12

          ctx.translate(shape.x, shape.y)
          ctx.rotate(shape.rotation)

          const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, currentSize * 1.2)
          gradient.addColorStop(0, shape.color + "FF")
          gradient.addColorStop(0.4, shape.color + "CC")
          gradient.addColorStop(0.8, shape.color + "88")
          gradient.addColorStop(1, shape.color + "11")
          ctx.fillStyle = gradient

          if (shape.type === "circle") {
            ctx.beginPath()
            ctx.arc(0, 0, currentSize, 0, Math.PI * 2)
            ctx.fill()
          } else if (shape.type === "square") {
            const radius = currentSize * 0.3
            drawRoundRect(ctx, -currentSize, -currentSize, currentSize * 2, currentSize * 2, radius)
            ctx.fill()
          } else if (shape.type === "triangle") {
            drawTriangle(ctx, 0, 0, currentSize)
            ctx.fill()
          }

          ctx.restore()
        }

        // Draw bright pulsating center
        ctx.save()
        ctx.translate(shape.x, shape.y)
        ctx.rotate(shape.rotation)
        ctx.globalAlpha = 0.9 + Math.sin(shape.pulsate * 2) * 0.1
        ctx.fillStyle = shape.color
        ctx.shadowBlur = 30
        ctx.shadowColor = shape.color

        const centerSize = currentSize * 0.4

        if (shape.type === "circle") {
          ctx.beginPath()
          ctx.arc(0, 0, centerSize, 0, Math.PI * 2)
          ctx.fill()
        } else if (shape.type === "square") {
          const radius = centerSize * 0.5
          drawRoundRect(ctx, -centerSize, -centerSize, centerSize * 2, centerSize * 2, radius)
          ctx.fill()
        } else if (shape.type === "triangle") {
          drawTriangle(ctx, 0, 0, centerSize)
          ctx.fill()
        }

        ctx.restore()

        // Draw dramatic particles
        shape.particles.forEach((particle) => {
          ctx.save()
          const alpha = (particle.life / particle.maxLife) * 0.9
          ctx.globalAlpha = alpha
          ctx.fillStyle = particle.color
          ctx.shadowBlur = 18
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

      if (distance < shape.size + 120) {
        const angle = Math.atan2(shape.y - clickY, shape.x - clickY)
        const force = 15

        // Add impulse
        shape.vx += Math.cos(angle) * force
        shape.vy += Math.sin(angle) * force
        shape.rotationSpeed += (Math.random() - 0.5) * 0.2

        // Dramatic particle explosion
        for (let i = 0; i < 35; i++) {
          const particleAngle = (Math.PI * 2 * i) / 35
          shape.particles.push({
            id: Date.now() + Math.random() + i,
            x: shape.x,
            y: shape.y,
            vx: Math.cos(particleAngle) * 12,
            vy: Math.sin(particleAngle) * 12,
            life: 120,
            maxLife: 120,
            color: shape.color,
            size: Math.random() * 5 + 2.5,
          })
        }
      }
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validaciones del frontend
    if (!username || !password || !invitationCode) {
      alert("Por favor completa todos los campos")
      return
    }

    if (password !== confirmPassword) {
      alert("Las contraseñas no coinciden")
      return
    }

    if (password.length < 6) {
      alert("La contraseña debe tener al menos 6 caracteres")
      return
    }

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          password,
          invitationCode,
        }),
      })

      const responseText = await response.text()

      if (response.ok) {
        alert("¡Usuario registrado correctamente! Ahora puedes iniciar sesión.")
        // Limpiar formulario
        setUsername("")
        setPassword("")
        setConfirmPassword("")
        setInvitationCode("")
        // Redirigir al login después de un pequeño delay
        setTimeout(() => {
          window.location.href = "/login"
        }, 1000)
      } else {
        alert(`Error: ${responseText}`)
      }
    } catch (error) {
      console.error("Error al registrar usuario:", error)
      alert("Error de conexión. Por favor intenta de nuevo.")
    }
  }

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-black via-red-950 via-orange-950 to-purple-950">
      {/* Animated Canvas Background */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 cursor-pointer"
        onClick={handleCanvasClick}
        style={{ zIndex: 1 }}
      />

      {/* Logo - Top Left Corner */}
      <div className="absolute top-6 left-6 z-20 flex items-center space-x-3">
        <div className="w-10 h-10 bg-red-900/20 backdrop-blur-xl rounded-lg border border-red-500/30 flex items-center justify-center">
          <Image
            src="/images/logo.png"
            alt="ShernyDev Logo"
            width={24}
            height={24}
            className="object-contain"
          />
        </div>
        <span className="text-red-100/90 font-light text-lg tracking-wide">ShernyDev</span>
      </div>

      {/* Register Form */}
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center p-4">
        {/* Time */}
        <div className="mb-6 text-center">
          <p className="text-6xl text-red-100/95 tracking-[0.05em] font-thin" style={{ fontFamily: 'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif' }}>{currentTime}</p>
          <p className="text-lg font-extralight text-red-200/70 tracking-wide mt-2">{currentDate}</p>
        </div>

        {/* Register Title */}
        <div className="mb-6 flex items-center space-x-2">
          <Shield className="w-6 h-6 text-red-400" />
          <p className="text-2xl font-extralight text-red-100/80 tracking-wide">Únete al sistema</p>
        </div>

        <form onSubmit={handleSubmit} className="w-80 space-y-6">
          {/* Username */}
          <div className="group">
            <p className="text-red-100/80 text-sm mb-2 font-extralight tracking-wide transition-colors group-focus-within:text-red-100/95 text-center">
              nombre de usuario
            </p>
            <Input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              className="w-full bg-red-900/10 backdrop-blur-xl border border-red-500/20 rounded-2xl px-6 py-4 text-red-100/90 placeholder:text-red-300/30 focus:border-red-400/40 focus:bg-red-900/15 focus:ring-0 text-lg font-extralight tracking-wide transition-all duration-300 text-center"
              placeholder=""
            />
          </div>

          {/* Password */}
          <div className="group">
            <p className="text-red-100/80 text-sm mb-2 font-extralight tracking-wide transition-colors group-focus-within:text-red-100/95 text-center">
              contraseña
            </p>
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-red-900/10 backdrop-blur-xl border border-red-500/20 rounded-2xl px-6 py-4 pr-12 text-red-100/90 placeholder:text-red-300/30 focus:border-red-400/40 focus:bg-red-900/15 focus:ring-0 text-lg font-extralight tracking-wide transition-all duration-300 text-center"
                placeholder=""
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-red-300/50 hover:text-red-200/80 transition-colors duration-200"
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div className="group">
            <p className="text-red-100/80 text-sm mb-2 font-extralight tracking-wide transition-colors group-focus-within:text-red-100/95 text-center">
              confirmar contraseña
            </p>
            <div className="relative">
              <Input
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="w-full bg-red-900/10 backdrop-blur-xl border border-red-500/20 rounded-2xl px-6 py-4 pr-12 text-red-100/90 placeholder:text-red-300/30 focus:border-red-400/40 focus:bg-red-900/15 focus:ring-0 text-lg font-extralight tracking-wide transition-all duration-300 text-center"
                placeholder=""
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-red-300/50 hover:text-red-200/80 transition-colors duration-200"
              >
                {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {/* Invitation Code */}
          <div className="group">
            <div className="flex items-center justify-center space-x-2 mb-2">
              <Key className="w-4 h-4 text-red-400/80" />
              <p className="text-red-100/80 text-sm font-extralight tracking-wide transition-colors group-focus-within:text-red-100/95">
                código de invitación
              </p>
            </div>
            <Input
              type="text"
              value={invitationCode}
              onChange={(e) => setInvitationCode(e.target.value)}
              required
              className="w-full bg-red-900/10 backdrop-blur-xl border border-red-500/20 rounded-2xl px-6 py-4 text-red-100/90 placeholder:text-red-300/30 focus:border-red-400/40 focus:bg-red-900/15 focus:ring-0 text-lg font-extralight tracking-wide transition-all duration-300 text-center"
              placeholder=""
            />
          </div>

          {/* Register Button */}
          <div className="pt-4">
            <Button
              type="submit"
              className="w-full bg-red-900/20 hover:bg-red-800/30 backdrop-blur-xl text-red-100/90 border border-red-500/30 hover:border-red-400/50 rounded-2xl py-4 text-lg font-extralight tracking-wide transition-all duration-300 shadow-lg hover:shadow-xl hover:shadow-red-900/20"
            >
              Crear Cuenta
            </Button>
          </div>

          {/* Login Link */}
          <div className="pt-4 text-center">
            <button 
              type="button"
              onClick={() => window.location.href = "/login"}
              className="text-red-300/60 hover:text-red-200/80 text-sm font-extralight tracking-wide transition-colors duration-300"
            >
              ¿Ya tienes cuenta? Iniciar sesión
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
