import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { verifyAccessTokenEdge, extractTokenFromCookies } from './lib/jwt'

export async function middleware(request: NextRequest) {
  // Rutas que requieren autenticación
  const protectedPaths = ['/dashboard', '/admin']
  
  const { pathname } = request.nextUrl
  
  // Verificar si la ruta actual está protegida
  const isProtectedPath = protectedPaths.some(path => pathname.startsWith(path))
  
  if (isProtectedPath) {
    const cookies = request.headers.get('cookie')
    const token = extractTokenFromCookies(cookies, 'token')
    
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url))
    }
    
    const decoded = await verifyAccessTokenEdge(token)
    if (!decoded) {
      // Token inválido o expirado, redirigir a login
      return NextResponse.redirect(new URL('/login', request.url))
    }
    
    // Agregar información del usuario a los headers para usar en componentes
    const response = NextResponse.next()
    response.headers.set('x-user-id', decoded.id.toString())
    response.headers.set('x-user-email', decoded.email)
    return response
  }
  
  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}
