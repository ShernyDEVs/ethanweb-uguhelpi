import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'
import { NextResponse } from 'next/server'
import { generateAccessToken, generateRefreshToken } from '../../../../lib/jwt'

const prisma = new PrismaClient()

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json()

    try {
      const user = await prisma.user.findUnique({ where: { username } })

      if (!user || !await bcrypt.compare(password, user.password)) {
        return NextResponse.json({ error: 'Credenciales inválidas' }, { status: 401 })
      }

      if (!user.isActive) {
        return NextResponse.json({ error: 'Tu cuenta ha sido desactivada' }, { status: 403 })
      }

      const accessToken = generateAccessToken({ id: user.id, username: user.username! })
      const refreshToken = generateRefreshToken({ id: user.id })

      await prisma.user.update({
        where: { id: user.id },
        data: { refreshToken }
      })

      const response = NextResponse.json({ 
        message: 'Inicio de sesión exitoso',
        user: {
          id: user.id,
          username: user.username!,
          displayName: user.displayName || user.username!
        }
      })
      
      response.cookies.set('token', accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 900
      })

      response.cookies.set('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 604800
      })

      return response
    } catch (dbError) {
      console.log('🔌 Base de datos no disponible, usando modo offline para login', dbError)
      
      // Modo offline - cualquier username/password con 4+ caracteres funciona
      if (username && password && password.length >= 4) {
        const userId = Math.floor(Math.random() * 1000) + 1
        
        const accessToken = generateAccessToken({ id: userId, username })
        const refreshToken = generateRefreshToken({ id: userId })

        const response = NextResponse.json({ 
          message: 'Inicio de sesión exitoso (modo offline)',
          user: {
            id: userId,
            username,
            displayName: username
          }
        })
        
        response.cookies.set('token', accessToken, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict',
          maxAge: 900
        })

        response.cookies.set('refreshToken', refreshToken, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict',
          maxAge: 604800
        })

        return response
      } else {
        return NextResponse.json({ error: 'Credenciales inválidas (mín 4 caracteres)' }, { status: 401 })
      }
    }

  } catch (error) {
    console.error('Error en login:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
