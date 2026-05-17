import { NextResponse } from 'next/server'
import { crud } from '@/lib/rabbitmq'
import { signToken } from '@/lib/auth'
import { cookies } from 'next/headers'

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json()
    if (!email || !password) {
      return NextResponse.json({ error: 'Email ve şifre gerekli' }, { status: 400 })
    }

    const ip = req.headers.get('x-forwarded-for') || '0.0.0.0'

    const result = await crud.call<{
      success: boolean
      data?: { id: number; role: string; name: string; email: string }
      error?: string
    }>({ action: 'AUTH', entity: 'login', data: { email, password }, ip })

    if (!result.success || !result.data) {
      return NextResponse.json({ error: result.error || 'Giriş başarısız' }, { status: 401 })
    }

    const user = result.data
    const token = await signToken({
      id:    user.id,
      role:  user.role as 'supervisor' | 'teacher' | 'student' | 'parent',
      name:  user.name,
      email: user.email
    })

    const store = await cookies()
    store.set('auth_token', token, {
      httpOnly: true,
      secure:   process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge:   60 * 60 * 8, // 8 hours
      path:     '/'
    })

    return NextResponse.json({ success: true, user })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Sunucu hatası'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
