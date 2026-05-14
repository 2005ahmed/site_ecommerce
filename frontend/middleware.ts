// middleware.ts (f racine dyal project)
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const token = request.cookies.get('token')?.value
  const user = request.cookies.get('user')?.value
  
  const isAdminPage = request.nextUrl.pathname.startsWith('/admin')
  const isClientPage = request.nextUrl.pathname.startsWith('/client')
  
  if (!token) {
    return NextResponse.redirect(new URL('/login', request.url))
  }
  
  if (user) {
    const userData = JSON.parse(user)
    
    if (isAdminPage && userData.role !== 'admin') {
      return NextResponse.redirect(new URL('/', request.url))
    }
    
    if (isClientPage && userData.role !== 'client') {
      return NextResponse.redirect(new URL('/', request.url))
    }
  }
  
  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*', '/client/:path*', '/profile/:path*']
}