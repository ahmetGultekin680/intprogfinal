import { NextResponse, NextRequest } from 'next/server'
import { getSessionFromRequest } from '@/lib/auth'
import { crud } from '@/lib/rabbitmq'

export async function GET(req: NextRequest) {
  const session = await getSessionFromRequest(req)
  if (!session) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 })
  const result = await crud.call({ action: 'READ', entity: 'attendance' })
  return NextResponse.json(result)
}

export async function POST(req: NextRequest) {
  const session = await getSessionFromRequest(req)
  if (!session || !['supervisor', 'teacher'].includes(session.role)) {
    return NextResponse.json({ error: 'Yetersiz yetki' }, { status: 403 })
  }
  const body = await req.json()
  const result = await crud.call({
    action: 'CREATE', entity: 'attendance', data: body,
    requesterId: session.id, ip: req.headers.get('x-forwarded-for') || '0.0.0.0'
  })
  return NextResponse.json(result)
}
