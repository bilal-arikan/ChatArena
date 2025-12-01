'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function DashboardPage() {
  const { user, loading, logout, fetchProfile } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user && !loading) {
      router.replace('/auth/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) {
      fetchProfile();
    }
  }, [user, fetchProfile]);

  if (!user) {
    return <p className="status">Yükleniyor...</p>;
  }

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1>Kontrol Paneli</h1>
          <p className="status">Rol bazlı korumalı alan</p>
        </div>
        <button className="button" style={{ width: 'auto', paddingInline: '1.5rem' }} onClick={logout}>
          Çıkış yap
        </button>
      </div>
      <div style={{ marginTop: '1.5rem' }}>
        <p>E-posta: {user.email}</p>
        <p>Ad Soyad: {user.name}</p>
        <p className="badge">Rol: {user.role}</p>
      </div>
    </div>
  );
}
