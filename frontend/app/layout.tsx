import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'ChatArena Auth Starter',
  description: 'Next.js + NestJS JWT auth starter'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body>
        <AuthProvider>
          <header className="navbar">
            <Link href="/">ChatArena</Link>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <Link href="/auth/login">Giriş</Link>
              <Link href="/auth/register">Kayıt</Link>
              <Link href="/dashboard">Panel</Link>
            </div>
          </header>
          <div className="container">{children}</div>
        </AuthProvider>
      </body>
    </html>
  );
}
