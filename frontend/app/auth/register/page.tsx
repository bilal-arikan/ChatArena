'use client';

import { FormEvent, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

export default function RegisterPage() {
  const { register, loading, error } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await register({ email, password, name });
  };

  return (
    <div className="card">
      <h1>Kayıt ol</h1>
      <p className="status">Yeni hesap oluştur ve otomatik giriş yap.</p>
      <form onSubmit={handleSubmit} style={{ marginTop: '1rem', display: 'grid', gap: '0.25rem' }}>
        <input className="input" placeholder="Ad Soyad" value={name} onChange={(e) => setName(e.target.value)} required />
        <input className="input" placeholder="E-posta" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input className="input" placeholder="Şifre" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        {error && <p style={{ color: '#ff9dbb' }}>{error}</p>}
        <button className="button" type="submit" disabled={loading}>
          {loading ? 'Gönderiliyor...' : 'Hesap oluştur'}
        </button>
      </form>
      <p style={{ marginTop: '1rem' }}>
        Zaten hesabın var mı? <Link href="/auth/login">Giriş yap</Link>
      </p>
    </div>
  );
}
