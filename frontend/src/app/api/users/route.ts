import { NextResponse, NextRequest } from 'next/server'
import { getSessionFromRequest } from '@/lib/auth'
import { crud } from '@/lib/rabbitmq'

export async function GET(req: NextRequest) {
  const session = await getSessionFromRequest(req)
  if (!session) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const role = searchParams.get('role') || undefined
  const id   = searchParams.get('id')   ? parseInt(searchParams.get('id')!) : undefined

  // Supervisor sees all; others see only themselves
  if (session.role !== 'supervisor' && id !== session.id) {
    return NextResponse.json({ error: 'Yetersiz yetki' }, { status: 403 })
  }

  const result = await crud.call({ action: 'READ', entity: 'users', data: { role }, id })
  return NextResponse.json(result)
}

export async function POST(req: NextRequest) {
  const session = await getSessionFromRequest(req)
  if (!session || session.role !== 'supervisor') {
    return NextResponse.json({ error: 'Yalnızca supervisor oluşturabilir' }, { status: 403 })
  }
  const body = await req.json()
  const result = await crud.call({
    action: 'CREATE', entity: 'users', data: body,
    requesterId: session.id, ip: req.headers.get('x-forwarded-for') || '0.0.0.0'
  })
  return NextResponse.json(result)
}

export async function PUT(req: NextRequest) {
  const session = await getSessionFromRequest(req)
  if (!session) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 })

  const body = await req.json()
  const { id, ...data } = body

  // Non-supervisors can only edit themselves
  if (session.role !== 'supervisor' && id !== session.id) {
    return NextResponse.json({ error: 'Yetersiz yetki' }, { status: 403 })
  }

  const result = await crud.call({
    action: 'UPDATE', entity: 'users', id, data,
    requesterId: session.id, ip: req.headers.get('x-forwarded-for') || '0.0.0.0'
  })
  return NextResponse.json(result)
}

export async function DELETE(req: NextRequest) {
  const session = await getSessionFromRequest(req)
  if (!session || session.role !== 'supervisor') {
    return NextResponse.json({ error: 'Yalnızca supervisor silebilir' }, { status: 403 })
  }
  const { id } = await req.json()
  const result = await crud.call({
    action: 'DELETE', entity: 'users', id,
    requesterId: session.id, ip: req.headers.get('x-forwarded-for') || '0.0.0.0'
  })
  return NextResponse.json(result)
}
