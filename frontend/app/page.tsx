'use client';

import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

export default function Home() {
  const { user } = useAuth();

  return (
    <main className="card">
      <h1 style={{ marginBottom: '0.5rem' }}>Merhaba! 👋</h1>
      <p className="status">
        JWT tabanlı auth akışı için Next.js + NestJS starter. API adresi ortam değişkeni ile gelir.
      </p>
      {user ? (
        <div>
          <p>Aktif kullanıcı: {user.email}</p>
          <p className="badge">Rol: {user.role}</p>
          <Link className="button" href="/dashboard" style={{ marginTop: '1rem' }}>
            Panele git
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <Link className="button" href="/auth/login">
            Giriş yap
          </Link>
          <Link className="button" href="/auth/register" style={{ background: '#0f1f38', border: '1px solid #3fb3ff', color: '#3fb3ff' }}>
            Kayıt ol
          </Link>
        </div>
      )}
    </main>
  );
}
