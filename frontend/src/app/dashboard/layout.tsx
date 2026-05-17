'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

interface User {
  id: number
  name: string
  email: string
  role: string
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchSession() {
      try {
        const res = await fetch('/api/auth/me')
        if (!res.ok) throw new Error('Unauthenticated')
        const data = await res.json()
        setUser(data.user)
      } catch (err) {
        router.push('/login')
      } finally {
        setLoading(false)
      }
    }
    fetchSession()
  }, [router])

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
  }

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#070a13',
        color: '#fff',
        fontSize: '1.2rem',
        fontWeight: 600
      }}>
        Yükleniyor...
      </div>
    )
  }

  if (!user) return null

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      backgroundColor: '#070a13',
      color: '#fff'
    }}>
      {/* Sidebar */}
      <aside style={{
        width: '280px',
        background: '#0d1326',
        borderRight: '1px solid var(--border-color)',
        display: 'flex',
        flexDirection: 'column',
        padding: '2rem 1.5rem',
        flexShrink: 0
      }}>
        <div style={{ marginBottom: '2.5rem' }}>
          <Link href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)' }}>Okul Portalı</span>
          </Link>
          <div style={{
            marginTop: '1.5rem',
            padding: '12px',
            background: 'rgba(255,255,255,0.02)',
            borderRadius: '12px',
            border: '1px solid var(--border-color)'
          }}>
            <p style={{ fontWeight: 700, fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.name}</p>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.email}</p>
            <span className={`badge badge-${user.role}`} style={{ marginTop: '8px', fontSize: '0.65rem' }}>
              {user.role.toUpperCase()}
            </span>
          </div>
        </div>

        {/* Menu Navigation based on role */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px', flexGrow: 1 }}>
          <Link href={`/dashboard/${user.role}`} className="btn-secondary" style={{ display: 'block', textAlign: 'left', textDecoration: 'none', padding: '10px 16px' }}>
            📊 Genel Bakış
          </Link>
          
          {user.role === 'supervisor' && (
            <>
              <Link href="/dashboard/supervisor/users" className="btn-secondary" style={{ display: 'block', textAlign: 'left', textDecoration: 'none', padding: '10px 16px', background: 'transparent', border: 'none' }}>
                👥 Kullanıcı CRUD
              </Link>
              <Link href="/dashboard/supervisor/permissions" className="btn-secondary" style={{ display: 'block', textAlign: 'left', textDecoration: 'none', padding: '10px 16px', background: 'transparent', border: 'none' }}>
                ⚙️ Dosya Kısıtlamaları
              </Link>
              <Link href="/dashboard/supervisor/logs" className="btn-secondary" style={{ display: 'block', textAlign: 'left', textDecoration: 'none', padding: '10px 16px', background: 'transparent', border: 'none' }}>
                📜 Sistem Logları
              </Link>
            </>
          )}

          {user.role === 'teacher' && (
            <>
              <Link href="/dashboard/teacher/grades" className="btn-secondary" style={{ display: 'block', textAlign: 'left', textDecoration: 'none', padding: '10px 16px', background: 'transparent', border: 'none' }}>
                📝 Not Defteri
              </Link>
              <Link href="/dashboard/teacher/assignments" className="btn-secondary" style={{ display: 'block', textAlign: 'left', textDecoration: 'none', padding: '10px 16px', background: 'transparent', border: 'none' }}>
                📚 Ödevler
              </Link>
            </>
          )}

          {user.role === 'student' && (
            <>
              <Link href="/dashboard/student/grades" className="btn-secondary" style={{ display: 'block', textAlign: 'left', textDecoration: 'none', padding: '10px 16px', background: 'transparent', border: 'none' }}>
                📖 Notlarım
              </Link>
              <Link href="/dashboard/student/assignments" className="btn-secondary" style={{ display: 'block', textAlign: 'left', textDecoration: 'none', padding: '10px 16px', background: 'transparent', border: 'none' }}>
                📅 Ödev Takvimi
              </Link>
            </>
          )}

          {user.role === 'parent' && (
            <>
              <Link href="/dashboard/parent/child" className="btn-secondary" style={{ display: 'block', textAlign: 'left', textDecoration: 'none', padding: '10px 16px', background: 'transparent', border: 'none' }}>
                👼 Öğrenci Durumu
              </Link>
            </>
          )}

          <Link href="/dashboard/files" className="btn-secondary" style={{ display: 'block', textAlign: 'left', textDecoration: 'none', padding: '10px 16px', background: 'transparent', border: 'none' }}>
            📁 Dosya Deposu & AI
          </Link>
        </nav>

        {/* Footer actions */}
        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
          <button onClick={handleLogout} className="btn-secondary" style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', background: 'rgba(239, 68, 68, 0.1)', borderColor: 'rgba(239, 68, 68, 0.2)', color: '#f87171' }}>
            🚪 Çıkış Yap
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main style={{
        flexGrow: 1,
        padding: '2.5rem',
        overflowY: 'auto',
        position: 'relative'
      }}>
        <div className="bg-glow-orb" style={{ top: '10%', right: '10%' }}></div>
        {children}
      </main>
    </div>
  )
}
