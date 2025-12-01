'use client';

import { FormEvent, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

export default function LoginPage() {
  const { login, loading, error } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await login(email, password);
  };

  return (
    <div className="card">
      <h1>Giriş yap</h1>
      <p className="status">JWT access + refresh token ile oturum açın.</p>
      <form onSubmit={handleSubmit} style={{ marginTop: '1rem', display: 'grid', gap: '0.25rem' }}>
        <input className="input" placeholder="E-posta" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input className="input" placeholder="Şifre" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        {error && <p style={{ color: '#ff9dbb' }}>{error}</p>}
        <button className="button" type="submit" disabled={loading}>
          {loading ? 'Gönderiliyor...' : 'Giriş yap'}
        </button>
      </form>
      <p style={{ marginTop: '1rem' }}>
        Hesabın yok mu? <Link href="/auth/register">Hemen kayıt ol</Link>
      </p>
    </div>
  );
}
