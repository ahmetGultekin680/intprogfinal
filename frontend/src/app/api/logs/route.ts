import { NextResponse, NextRequest } from 'next/server'
import { getSessionFromRequest } from '@/lib/auth'
import { crud } from '@/lib/rabbitmq'

export async function GET(req: NextRequest) {
  const session = await getSessionFromRequest(req)
  if (!session || session.role !== 'supervisor') {
    return NextResponse.json({ error: 'Yetkisiz' }, { status: 403 })
  }
  const result = await crud.call({ action: 'READ', entity: 'logs' })
  return NextResponse.json(result)
}
