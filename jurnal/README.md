# MFk - Micro Freelance Kampung

## Project Overview
MFk adalah platform freelance marketplace yang dirancang khusus untuk menghubungkan **Penjoki** (penyedia jasa/freelancer) dengan **Pencari Jasa** (client) di tingkat UMKM dan komunitas lokal. Dilengkapi sistem escrow (rekening bersama), progress tracking, dan manajemen revisi.

## Tech Stack
- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS 3
- **Routing**: React Router DOM v6
- **Icons**: Lucide React
- **Backend & Database**: Supabase (PostgreSQL + Auth + Storage)
- **State Management**: React Context API

## Fitur Utama

### Autentikasi & Role
- Register dengan pilih role (Penjoki / Pencari Jasa)
- Login email + password
- Login dengan Google OAuth
- Role-based sidebar & dashboard

### Job Management
- Client posting job (+ upload lampiran PDF/Gambar)
- Freelancer cari & filter job
- Job otomatis ditutup setelah ada proposal diterima

### Proposal System
- Freelancer ajukan proposal (harga + estimasi hari)
- Client lihat detail freelancer (avatar, rating, skills, portfolio, review)
- Client terima/tolak proposal

### Pembayaran Escrow
- Client bayar DP 50% atau Full 100%
- Dana **dibekukan** di escrow
- Setelah job selesai & disetujui → dana **cair** ke wallet freelancer
- Metode: Transfer Bank, E-Wallet, QRIS

### Progress Tracking
- Freelancer update progress 0-100%
- Upload file hasil kerja
- Timeline riwayat progress (client bisa lihat)
- Tombol "Kirim Hasil & Selesai"

### Sistem Revisi
- Client minta revisi (+ upload file referensi)
- Freelancer lihat revisi di menu khusus
- Freelancer kerjakan + upload hasil revisi
- Client review lagi

### Approval & Review
- Client beri rating bintang 1-5
- Client tulis review text
- Escrow released → dana masuk wallet freelancer
- Job status → Completed

### Earnings & Wallet
- Saldo dihitung dari riwayat transaksi (real-time)
- Top up wallet
- Tarik dana ke rekening bank
- Riwayat earnings per job
- Dana escrow beku/cair

### Fitur Lainnya
- Chat real-time antar user
- Portfolio showcase
- Notifikasi
- Settings (ganti foto, profil, password)
- Admin dashboard

## Cara Menjalankan
```bash
cd mfk-freelance
npm install
npm run dev
```

## Setup Supabase
1. Buat project di [supabase.com](https://supabase.com)
2. Jalankan SQL files di SQL Editor:
   - `supabase-schema.sql` — Schema utama
   - `supabase-escrow.sql` — Escrow & transactions
   - `supabase-progress.sql` — Progress tracking
   - `supabase-revision.sql` — Revision system
3. Buat Storage bucket `profiles` (public)
4. Atur Storage policies (upload, read, delete)
5. Matikan Email Confirmation (Auth > Providers > Email)
6. (Opsional) Setup Google OAuth
7. Edit file `.env`:
   ```
   VITE_SUPABASE_URL=https://xxxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGci...
   ```

## Struktur Folder
```
mfk-freelance/
├── src/
│   ├── components/       # UI Components (Sidebar, Header, PaymentModal)
│   ├── context/          # Auth & Data Context (Supabase queries)
│   ├── data/             # Mock data (fallback)
│   ├── layouts/          # Page layouts
│   ├── lib/              # Supabase client config
│   ├── pages/            # All pages
│   ├── types/            # TypeScript types (database schema)
│   ├── App.tsx           # Main app with routing
│   ├── main.tsx          # Entry point
│   └── index.css         # Global styles
├── jurnal/               # Dokumentasi pengembangan
├── supabase-schema.sql   # Database schema utama
├── supabase-escrow.sql   # Schema escrow & transactions
├── supabase-progress.sql # Schema progress tracking
├── supabase-revision.sql # Schema revision system
├── .env                  # Environment variables
├── .env.example          # Template env
├── package.json
├── tailwind.config.js
└── vite.config.ts
```

## Dokumentasi Jurnal
| File | Isi |
|------|-----|
| `01-Setup-Project.md` | Setup project awal |
| `02-Auth-System.md` | Autentikasi & role-based routing |
| `03-Database-Design.md` | Desain database & mock data |
| `04-UI-Components.md` | Komponen UI & layout |
| `05-Job-Management.md` | Job CRUD & filtering |
| `06-Proposal-Flow.md` | Proposal submit & review |
| `07-Chat-System.md` | Chat messaging |
| `08-Earnings-Wallet.md` | Earnings & wallet awal |
| `09-Portfolio-Review.md` | Portfolio & review |
| `10-Notifications-Settings.md` | Notifikasi & settings |
| `11-Final-Testing.md` | Testing & summary awal |
| `12-Supabase-Integration.md` | Integrasi Supabase penuh |
| `13-Update-Lengkap.md` | **Update terbaru: Escrow, Revisi, Progress, UI** |

## Alur Lengkap Platform
```
Register → Login → Posting Job → Proposal → Pembayaran (Escrow)
  → Progress → Revisi → Approval (Review + Rating) → Dana Cair → Withdraw
```
