import { NextResponse, NextRequest } from 'next/server'
import { getSessionFromRequest } from '@/lib/auth'
import { crud } from '@/lib/rabbitmq'

export async function GET(req: NextRequest) {
  const session = await getSessionFromRequest(req)
  if (!session) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 })
  const result = await crud.call({ action: 'READ', entity: 'permissions' })
  return NextResponse.json(result)
}

export async function PUT(req: NextRequest) {
  const session = await getSessionFromRequest(req)
  if (!session || session.role !== 'supervisor') {
    return NextResponse.json({ error: 'Yetersiz yetki' }, { status: 403 })
  }
  const { id, ...data } = await req.json()
  const result = await crud.call({
    action: 'UPDATE', entity: 'permissions', id, data,
    requesterId: session.id, ip: req.headers.get('x-forwarded-for') || '0.0.0.0'
  })
  return NextResponse.json(result)
}
