import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { token } = await request.json()
    
    // Verificar que el token coincida con el de la variable de entorno
    const adminToken = process.env.ADMIN_ACCESS_TOKEN
    
    if (!adminToken) {
      return NextResponse.json(
        { error: 'Token de administrador no configurado' },
        { status: 500 }
      )
    }
    
    if (token === adminToken) {
      // Token válido - crear una session temporal
      const response = NextResponse.json({ success: true })
      
      // Guardar en una cookie que expira en 24 horas
      response.cookies.set('admin_access', 'granted', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 24 * 60 * 60 // 24 horas
      })
      
      return response
    } else {
      return NextResponse.json(
        { error: 'Token inválido' },
        { status: 401 }
      )
    }
  } catch (error) {
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
