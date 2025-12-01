# ChatArena tam yığın iskeleti

Next.js tabanlı frontend ve NestJS + TypeORM tabanlı backend için JWT kimlik doğrulama başlangıç paketi.

## Dizim
- `frontend/`: Next.js 14 uygulaması. `NEXT_PUBLIC_API_URL` ile backend adresi belirlenir.
- `backend/`: NestJS + TypeORM API. `/auth/register`, `/auth/login`, `/auth/refresh`, `/auth/profile` uç noktalarını içerir.
- `.env.example` dosyaları hem frontend hem backend için ortam değişkeni şablonlarını içerir.

## Kurulum (Windows kabuklarına uygun)
1. PostgreSQL erişimini hazırlayın ve `.env.example` dosyalarını kopyalayın:
   ```powershell
   cd backend
   copy .env.example .env
   cd ..\frontend
   copy .env.example .env
   ```
2. Bağımlılıkları kurun (npm registry erişimi gerekiyorsa kurumsal proxy ayarlarını ekleyin):
   ```powershell
   cd frontend
   npm install
   cd ..\backend
   npm install
   ```
3. Migrasyonları çalıştırın:
   ```powershell
   cd backend
   npm run migration:run
   ```
4. Geliştirme sunucularını başlatın:
   ```powershell
   # Backend
   npm run start:dev

   # Yeni bir terminalde frontend
   cd ..\frontend
   npm run dev
   ```

## Dağıtım özetleri
- **Backend (Railway/Render/Supabase):**
  - Çevre değişkenleri: `PORT`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASS`, `DB_NAME`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `JWT_EXPIRES_IN`, `JWT_REFRESH_EXPIRES_IN`.
  - Build komutu: `npm install && npm run build` (gerekirse `npm run migration:run`).
  - Çalıştırma komutu: `npm run start`.
- **Frontend (Vercel):**
  - Çevre değişkeni: `NEXT_PUBLIC_API_URL` (deploy edilen backend adresi).
  - Build komutu: `npm install && npm run build`.
  - Output: `.next/` (Vercel varsayılanı).
- **CI / temel komutlar:**
  - Frontend: `npm run lint`, `npm run build`.
  - Backend: `npm run build`, `npm run migration:run` (deployment öncesi veri tabanı şeması).

## Rol kontrollü JWT akışı
- Kayıt ve giriş uç noktaları access + refresh token üretir.
- `Authorization: Bearer <token>` ile `/auth/profile` isteği yapılır.
- `roles.guard` ile `@Roles('admin')` anotasyonu, admin-only örnek uç noktasını (`/auth/admin-check`) korur.
