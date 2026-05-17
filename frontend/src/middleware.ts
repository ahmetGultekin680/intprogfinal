import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { jwtVerify } from 'jose'

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'super_secret_jwt_key_2024_school'
)

export async function middleware(req: NextRequest) {
  const token = req.cookies.get('auth_token')?.value
  const path = req.nextUrl.pathname

  // Protected paths
  if (path.startsWith('/dashboard')) {
    if (!token) {
      return NextResponse.redirect(new URL('/login', req.url))
    }

    try {
      const { payload } = await jwtVerify(token, SECRET)
      const role = payload.role as string

      // If user tries to access basic dashboard overview, route to their specific role dashboard
      if (path === '/dashboard') {
        return NextResponse.redirect(new URL(`/dashboard/${role}`, req.url))
      }

      // Supervisor has total rights; others can only access their specific panel or files directory
      if (role !== 'supervisor' && path.startsWith('/dashboard/supervisor')) {
        return NextResponse.redirect(new URL(`/dashboard/${role}`, req.url))
      }

      if (role === 'student' && path.startsWith('/dashboard/teacher')) {
        return NextResponse.redirect(new URL('/dashboard/student', req.url))
      }

      if (role === 'teacher' && path.startsWith('/dashboard/student')) {
        return NextResponse.redirect(new URL('/dashboard/teacher', req.url))
      }

    } catch (err) {
      // Invalid/Expired token
      const res = NextResponse.redirect(new URL('/login', req.url))
      res.cookies.delete('auth_token')
      return res
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*']
}
