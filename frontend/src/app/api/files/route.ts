import { NextResponse, NextRequest } from 'next/server'
import { getSessionFromRequest } from '@/lib/auth'
import { crud, ai } from '@/lib/rabbitmq'
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'

// Helper to check upload permission
async function getUploadPermission(role: string) {
  try {
    const res = await crud.call<{
      success: boolean
      data?: Array<{ id: number; value: any }>
    }>({ action: 'READ', entity: 'permissions' })

    if (res.success && res.data && res.data.length > 0) {
      const perm = res.data[0].value
      const allowedRoles = perm.allowed_roles || []
      const maxSizeMb = perm.max_size_mb || 10
      const allowedTypes = perm.allowed_types || []
      
      const isAllowed = allowedRoles.includes(role)
      return { isAllowed, maxSizeMb, allowedTypes }
    }
  } catch (err) {
    console.error('Permission check error:', err)
  }
  
  // Default fallback permissions
  return {
    isAllowed: ['supervisor', 'teacher'].includes(role),
    maxSizeMb: 5,
    allowedTypes: ['pdf', 'doc', 'docx', 'txt', 'png', 'jpg']
  }
}

export async function GET(req: NextRequest) {
  const session = await getSessionFromRequest(req)
  if (!session) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 })

  const result = await crud.call({ action: 'READ', entity: 'files' })
  return NextResponse.json(result)
}

export async function POST(req: NextRequest) {
  const session = await getSessionFromRequest(req)
  if (!session) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 })

  // Check role-based permission dynamically from DB
  const { isAllowed, maxSizeMb, allowedTypes } = await getUploadPermission(session.role)
  if (!isAllowed) {
    return NextResponse.json({ error: 'Dosya yükleme yetkiniz kısıtlanmıştır.' }, { status: 403 })
  }

  try {
    const formData = await req.formData()
    const file = formData.get('file') as File | null
    if (!file) {
      return NextResponse.json({ error: 'Dosya bulunamadı' }, { status: 400 })
    }

    // Size limit verification
    const sizeInMb = file.size / (1024 * 1024)
    if (sizeInMb > maxSizeMb) {
      return NextResponse.json({ error: `Dosya boyutu sınırı aşıyor. Maksimum limit: ${maxSizeMb}MB` }, { status: 400 })
    }

    // File type extension check
    const filename = file.name
    const ext = filename.split('.').pop()?.toLowerCase() || ''
    if (!allowedTypes.includes(ext)) {
      return NextResponse.json({ error: `Bu dosya tipine izin verilmiyor: .${ext}. İzin verilenler: ${allowedTypes.join(', ')}` }, { status: 400 })
    }

    // Read file bytes
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Save path inside Docker uploads volume
    const uploadDir = join(process.cwd(), 'public', 'uploads')
    await mkdir(uploadDir, { recursive: true })
    const uniqueFilename = `${Date.now()}_${filename.replace(/\s+/g, '_')}`
    const filePath = join(uploadDir, uniqueFilename)
    
    await writeFile(filePath, buffer)

    // Save metadata in database via RPC
    const fileData = {
      filename: file.name,
      unique_name: uniqueFilename,
      path: `/uploads/${uniqueFilename}`,
      absolute_path: `/app/public/uploads/${uniqueFilename}`, // path inside docker
      file_type: ext,
      size_bytes: file.size,
      uploader_id: session.id,
      uploader_name: session.name,
      uploader_role: session.role,
      ai_result: 'İşleniyor...',
      converted_content: null
    }

    const dbResult = await crud.call<{ success: boolean; data?: { new_id: number }; error?: string }>({
      action: 'CREATE',
      entity: 'files',
      data: fileData,
      requesterId: session.id,
      ip: req.headers.get('x-forwarded-for') || '0.0.0.0'
    })

    if (!dbResult.success || !dbResult.data) {
      return NextResponse.json({ error: dbResult.error || 'Veritabanı kayıt hatası' }, { status: 500 })
    }

    const fileId = dbResult.data.new_id

    // Asynchronously dispatch to Python AI Consumer via RabbitMQ
    ai.call({
      file_id: fileId,
      file_path: `/app/public/uploads/${uniqueFilename}`, // standard shared volume path
      file_type: ext,
      uploader_id: session.id
    }).catch(err => {
      console.error('AI dispatch failed:', err)
    })

    return NextResponse.json({
      success: true,
      data: {
        id: fileId,
        filename: file.name,
        path: `/uploads/${uniqueFilename}`,
        ai_status: 'AI analizi başlatıldı.'
      }
    })

  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Yükleme başarısız' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  const session = await getSessionFromRequest(req)
  if (!session) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 })

  const { id } = await req.json()
  const result = await crud.call({
    action: 'DELETE',
    entity: 'files',
    id,
    requesterId: session.id,
    ip: req.headers.get('x-forwarded-for') || '0.0.0.0'
  })
  return NextResponse.json(result)
}
