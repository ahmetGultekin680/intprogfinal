import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Okul Yönetim Portali — Akıllı Eğitim Platformu',
  description: 'Öğrenci, öğretmen, veli ve yönetim modülleri ile entegre, AI destekli gelecek nesil okul yönetim bilgi sistemi.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  )
}
