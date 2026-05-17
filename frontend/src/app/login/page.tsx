'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const initialRole = searchParams.get('role') || 'student'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('Admin123!') // default seed password
  const [role, setRole] = useState(initialRole)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Quick autofill based on selected role
  useEffect(() => {
    if (role === 'supervisor') {
      setEmail('supervisor@school.com')
    } else if (role === 'teacher') {
      setEmail('teacher@school.com')
    } else if (role === 'student') {
      setEmail('student@school.com')
    } else if (role === 'parent') {
      setEmail('parent@school.com')
    }
  }, [role])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })
      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Giriş yapılamadı')
      }

      // Route based on role
      router.push(`/dashboard/${data.user.role || role}`)
    } catch (err: any) {
      setError(err.message || 'Bir hata oluştu')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem',
      backgroundColor: '#070a13',
      position: 'relative',
      backgroundImage: 'radial-gradient(circle at center, rgba(99, 102, 241, 0.1) 0%, transparent 70%)',
    }}>
      <div className="bg-glow-orb" style={{ top: '25%', left: '25%' }}></div>

      <div className="glass-panel" style={{
        width: '100%',
        maxWidth: '480px',
        padding: '3rem 2.5rem',
        zIndex: 10
      }}>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <Link href="/" style={{
            textDecoration: 'none',
            fontSize: '0.85rem',
            color: 'var(--primary)',
            fontWeight: 700,
            letterSpacing: '1px',
            textTransform: 'uppercase',
            display: 'inline-block',
            marginBottom: '1rem'
          }}>
            ← ANA SAYFAYA DÖN
          </Link>
          <h2 style={{ fontSize: '2rem', fontWeight: 800 }}>Sisteme Giriş Yapın</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.5rem' }}>
            Okul Bilgi Sistemine erişmek için bilgilerinizi girin.
          </p>
        </div>

        {error && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.15)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            color: '#f87171',
            padding: '12px 16px',
            borderRadius: '8px',
            fontSize: '0.875rem',
            marginBottom: '1.5rem',
            fontWeight: 500
          }}>
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
              ROLÜNÜZ
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="glass-input"
              style={{ width: '100%', height: '48px', cursor: 'pointer' }}
            >
              <option value="supervisor" style={{ background: '#121829', color: '#fff' }}>Supervisor / Yönetici</option>
              <option value="teacher" style={{ background: '#121829', color: '#fff' }}>Öğretmen</option>
              <option value="student" style={{ background: '#121829', color: '#fff' }}>Öğrenci</option>
              <option value="parent" style={{ background: '#121829', color: '#fff' }}>Veli</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
              E-POSTA ADRESİ
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="isim@school.com"
              className="glass-input"
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
              ŞİFRE
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
              className="glass-input"
            />
          </div>

          <button
            type="submit"
            className="btn-primary"
            disabled={loading}
            style={{ width: '100%', padding: '14px', marginTop: '1rem', fontSize: '1rem' }}
          >
            {loading ? 'Giriş Yapılıyor...' : 'Giriş Yap'}
          </button>
        </form>

        <div style={{
          marginTop: '2rem',
          padding: '1.25rem',
          background: 'rgba(255, 255, 255, 0.02)',
          border: '1px dashed var(--border-color)',
          borderRadius: '8px',
          fontSize: '0.8rem'
        }}>
          <p style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '6px' }}>🔑 ÖRNEK GİRİŞ BİLGİLERİ:</p>
          <ul style={{ listStyleType: 'none', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <li><strong>Supervisor:</strong> supervisor@school.com</li>
            <li><strong>Öğretmen:</strong> teacher@school.com</li>
            <li><strong>Öğrenci:</strong> student@school.com</li>
            <li><strong>Veli:</strong> parent@school.com</li>
            <li style={{ marginTop: '4px', color: 'var(--primary)' }}><strong>Şifre:</strong> Admin123!</li>
          </ul>
        </div>
      </div>
    </main>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={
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
    }>
      <LoginForm />
    </Suspense>
  )
}
