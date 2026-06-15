# 12 - Supabase Integration & Registration

## Tanggal: 14 Juni 2026

## Yang Dikerjakan

### 1. Instalasi Supabase
- Install `@supabase/supabase-js`
- Buat file konfigurasi `src/lib/supabase.ts`
- Buat file `.env` dan `.env.example` untuk credentials

### 2. Halaman Pendaftaran (Register)
- Buat `RegisterPage.tsx` dengan 2 langkah:
  - **Langkah 1**: Pilih peran (Penjoki / Pencari Jasa) dengan tombol besar dan ikon
  - **Langkah 2**: Form pendaftaran (nama, username, email, password)
- Registrasi terhubung ke Supabase Auth (`supabase.auth.signUp`)
- Metadata role dikirim bersama signup
- Auto-redirect ke login setelah berhasil daftar

### 3. Update Halaman Login
- Hapus semua tombol quick login (Penjoki, Pencari Jasa, Admin)
- Login sekarang hanya menggunakan form email & password
- Terhubung ke Supabase Auth (`supabase.auth.signInWithPassword`)
- Tambah link "Daftar di sini" ke halaman register

### 4. Update AuthContext
- Dual-mode authentication:
  - **Supabase mode**: Jika `.env` terisi, gunakan Supabase Auth
  - **Mock mode**: Jika `.env` belum diisi, gunakan data lokal (fallback)
- Auto-load profile dari Supabase setelah login
- Session persistence (tetap login setelah refresh)
- Loading spinner saat mengecek session

### 5. SQL Schema (`supabase-schema.sql`)
File SQL lengkap berisi:
- 10 tabel: profiles, jobs, proposals, messages, conversations, earnings, wallets, portfolios, reviews, notifications
- Custom ENUM types untuk role, status job, status proposal, status payment
- Indexes untuk performa query
- Row Level Security (RLS) policies
- Auto-create profile trigger saat user signup
- Auto-update `updated_at` trigger

### 6. Flow Registrasi
```
User buka /register → Pilih role (Penjoki/Pencari Jasa)
  → Isi form (nama, username, email, password)
  → Klik "Daftar Sekarang"
  → Supabase Auth: signUp() dengan metadata role
  → Trigger: auto-create profile di tabel profiles
  → Trigger: auto-create wallet di tabel wallets
  → Redirect ke /login
  → User login dengan email & password
  → Masuk ke dashboard sesuai role
```

## File yang Dibuat/Diubah
| File | Status |
|------|--------|
| `src/lib/supabase.ts` | Baru - Konfigurasi Supabase client |
| `src/pages/RegisterPage.tsx` | Baru - Halaman pendaftaran |
| `src/pages/LoginPage.tsx` | Diubah - Hapus quick login, tambah link register |
| `src/context/AuthContext.tsx` | Diubah - Dual-mode auth (Supabase + mock) |
| `src/App.tsx` | Diubah - Tambah route /register |
| `src/vite-env.d.ts` | Baru - Type definitions untuk Vite env |
| `.env` | Baru - Environment variables |
| `.env.example` | Baru - Template env untuk referensi |
| `supabase-schema.sql` | Baru - SQL schema lengkap |

## Cara Setup Supabase
1. Buat akun di [supabase.com](https://supabase.com)
2. Buat project baru
3. Buka SQL Editor, copy-paste isi `supabase-schema.sql`, lalu Run
4. Buka Settings > API, copy Project URL dan anon key
5. Edit file `.env`:
   ```
   VITE_SUPABASE_URL=https://xxxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGci...
   ```
6. Restart dev server (`npm run dev`)

## Tantangan
- Membuat sistem yang tetap jalan meskipun Supabase belum dikonfigurasi
- Solusi: Dual-mode auth (Supabase + mock data fallback)
- Supabase auto-creates profile via database trigger, bukan dari kode

## Langkah Selanjutnya
- Setup Supabase credentials di file `.env`
- Jalankan SQL schema di Supabase SQL Editor
- Testing registrasi dan login flow
- Migrate DataContext ke Supabase queries
