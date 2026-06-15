# 13 - Update Lengkap: Escrow, Revisi, Progress & UI

## Tanggal: 15 Juni 2026

## Ringkasan Update

Update besar yang menambahkan sistem pembayaran escrow, fitur revisi, progress tracking, dan perbaikan UI/UX secara menyeluruh.

---

## 1. SISTEM ESCROW (REKENING BERSAMA)

### File yang Dibuat/Diubah
- `supabase-escrow.sql` — Schema database escrow
- `src/pages/PaymentPage.tsx` — Halaman pembayaran (sekarang redirect)
- `src/components/PaymentModal.tsx` — Popup pembayaran

### Fitur
- Client bayar DP 50% atau Full 100%
- Dana **dibekukan** di escrow (tidak langsung masuk ke freelancer)
- Setelah job selesai & client approve → dana **cair** ke wallet freelancer
- Metode bayar: Transfer Bank, E-Wallet, QRIS

### Tampilan
```
┌─────────────────────────────────┐
│  Pembayaran Escrow         [X]  │
│                                 │
│  Job: Pembuatan PPT             │
│  Harga: Rp 500.000              │
│                                 │
│  [Full Payment] [DP 50%]        │
│  Rp 500.000     Rp 250.000     │
│                                 │
│  [🏦 Transfer Bank]             │
│  [📱 E-Wallet]                  │
│  [📷 QRIS]                      │
│                                 │
│  Total Bayar: Rp 500.000        │
│  🔒 Dana dibekukan di escrow   │
│                                 │
│  [Batal] [Bayar & Bekukan]     │
└─────────────────────────────────┘
```

### Alur Escrow
```
Proposal Diterima → Popup Pembayaran Muncul
  → Client pilih DP/Full + metode bayar
  → Dana dipotong dari wallet client
  → Masuk escrow (BEKU)
  → Job jadi "Active"
  → Freelancer kerjakan → selesai
  → Client approve → Dana CAIR ke wallet freelancer
```

---

## 2. SISTEM REVISI

### File yang Dibuat/Diubah
- `supabase-revision.sql` — Schema tabel revisions
- `src/pages/RevisionsPage.tsx` — Menu Revisi (freelancer)
- `src/pages/JobsPage.tsx` — Tombol Minta Revisi (client)

### Fitur Client
- Tombol **"Minta Revisi"** di job card (oranye)
- Modal revisi dengan text + upload file/foto referensi
- Badge **"Revisi Diminta"** muncul di job card

### Fitur Freelancer
- Menu **"Revisi"** di sidebar (ikon segitiga oranye)
- Daftar revisi pending dengan badge jumlah
- Form selesaikan revisi: keterangan + upload file hasil
- Riwayat revisi selesai

### Tampilan Modal Revisi (Client)
```
┌──────────────────────────────────┐
│  🔄 Minta Revisi                 │
│  Jelaskan yang perlu direvisi    │
│                                  │
│  [Textarea: catatan revisi...]   │
│                                  │
│  Lampiran File/Foto (opsional)   │
│  ┌────────────────────────────┐  │
│  │  📎 Klik untuk upload     │  │
│  │  PDF, Gambar, max 10MB    │  │
│  └────────────────────────────┘  │
│  📄 referensi.pdf (245 KB) [X]  │
│                                  │
│  [Batal]        [Kirim Revisi]  │
└──────────────────────────────────┘
```

### Tampilan Menu Revisi (Freelancer)
```
┌──────────────────────────────────┐
│  ⚠️ Revisi                       │
│  Daftar revisi dari client       │
│                                  │
│  REVISI PENDING          [2]    │
│  ┌────────────────────────────┐  │
│  │ Job: Desain Logo           │  │
│  │ Client: Budi · 15 Jun      │  │
│  │ "Warna kurang sesuai..."   │  │
│  │ [Selesaikan Revisi]        │  │
│  └────────────────────────────┘  │
│                                  │
│  REVISI SELESAI                  │
│  ✅ Job: Edit Video — Selesai   │
└──────────────────────────────────┘
```

---

## 3. PROGRESS TRACKING

### File yang Dibuat/Diubah
- `supabase-progress.sql` — Schema tabel job_updates
- `src/pages/JobProgressPage.tsx` — Halaman progress freelancer
- `src/pages/JobsPage.tsx` — Progress bar di job card (client bisa lihat)

### Fitur Freelancer (Progress Job)
- Daftar job aktif dengan progress bar
- Slider 0-100% untuk update progress
- Upload file hasil kerja
- Tombol "Kirim Hasil & Selesai" (muncul saat 100% + ada file)
- Timeline riwayat semua update

### Fitur Client (Progres Job)
- Progress bar di setiap job card
- Tombol "Lihat X update progress" → expand timeline
- Lihat update freelancer + file yang dikirim
- Info escrow (dana beku/cair)

### Tampilan Progress Bar
```
┌──────────────────────────────────┐
│  Job: Desain Logo     [Active]  │
│  Deskripsi...                    │
│  Rp 500.000 · Deadline: 20 Jun  │
│                                  │
│  📊 Progress          75%       │
│  ████████████████░░░░░░░░░░     │
│                                  │
│  [Minta Revisi] [✅ Sudah Benar]│
│  📄 Lihat 3 update progress     │
└──────────────────────────────────┘
```

---

## 4. APPROVAL DENGAN REVIEW & RATING

### File yang Diubah
- `src/pages/JobsPage.tsx` — Modal approval

### Fitur
- Tombol **"Sudah Benar & Cairkan Dana"** (hijau)
- Popup approval dengan:
  - ⭐ Rating bintang 1-5 (klik bintang)
  - 📝 Text review (opsional)
  - Info escrow yang akan dicairkan
- Setelah konfirmasi:
  - Review tersimpan ke database
  - Escrow released → dana masuk wallet freelancer
  - Job → Completed
  - Badge "Disetujui" muncul

### Tampilan Modal Approval
```
┌──────────────────────────────────┐
│  👍 Setujui & Cairkan Dana       │
│  Berikan review untuk freelancer │
│                                  │
│  Rating Freelancer:              │
│  ⭐⭐⭐⭐⭐  5/5              │
│                                  │
│  Review (opsional):              │
│  [Textarea: review text...]      │
│                                  │
│  ✅ Dana escrow akan dicairkan   │
│                                  │
│  [Batal]  [Konfirmasi & Cairkan]│
└──────────────────────────────────┘
```

---

## 5. UPLOAD FILE

### Fitur Upload yang Tersedia

| Halaman | Jenis Upload | Format | Max |
|---------|-------------|--------|-----|
| Posting Job | Lampiran job | PDF, DOC, PPT, Gambar, ZIP | 10MB |
| Progress Job | File hasil kerja | PDF, DOC, Gambar, Video, ZIP | 10MB |
| Minta Revisi (Client) | Referensi revisi | PDF, Gambar, DOC | 10MB |
| Selesai Revisi (Freelancer) | Hasil revisi | PDF, Gambar, DOC, Video | 10MB |
| Settings | Foto profil | JPG, PNG | 5MB |

### Semua upload ke Supabase Storage (bucket: `profiles`)

---

## 6. EARNINGS & WALLET (GABUNG)

### Perubahan
- Menu ~~Earnings~~ dan ~~Wallet~~ → **"Earnings & Wallet"** (satu halaman)
- `/earnings` redirect ke `/wallet`

### Konten Halaman
1. **Saldo Banner** — Saldo tersedia + dana beku + tombol Top Up/Tarik
2. **Stats Cards** (4 kolom):
   - Total Masuk
   - Total Ditarik
   - Dana Beku
   - Pending
3. **Pendapatan dari Job** — Tabel earnings per job
4. **Top Up Form** — Dengan quick amount buttons
5. **Tarik Dana Form** — Dengan pilih bank + nomor rekening
6. **Riwayat Transaksi** — Semua transaksi dengan icon & badge

### Saldo Dihitung dari Transaksi
Saldo tidak lagi dibaca dari tabel wallets (bisa stale), tapi **dihitung langsung** dari riwayat transaksi:
```
Saldo = Top Up + Escrow Cair + Refund - Penarikan - Escrow Hold
```

---

## 7. PERUBAHAN SIDEBAR

### Menu Penjoki (Freelancer)
```
📊 Dashboard
📈 Progres Job
⚠️  Revisi          ← BARU
📄 Proposal
🔔 Job Alert
🖼️  Portfolio
💰 Earnings & Wallet ← DIGABUNG
⭐ Review
💬 Chat
🔔 Notifikasi
⚙️  Pengaturan
🚪 Logout
```

### Menu Pencari Jasa (Client)
```
📊 Dashboard
📋 Posting Job
📈 Progres Job       ← DIGANTI dari "Job Saya"
📄 Proposal Masuk
💬 Chat
⭐ Review
💰 Earnings & Wallet ← DIGABUNG
🔔 Notifikasi
⚙️  Pengaturan
🚪 Logout
```

---

## 8. PERBAIKAN BUG

### Freelancer ID Not Set
- **Masalah**: Saat proposal diterima, `freelancer_id` di tabel jobs tidak diisi
- **Fix**: Tambah update `freelancer_id` saat accept proposal
- **SQL Fix**: Update existing jobs dari proposal yang sudah accepted

### Progress Selalu 0%
- **Masalah**: Kolom `progress` tidak di-map dari database
- **Fix**: Tambah mapping `progress`, `revisionStatus`, `revisionNotes` di DataContext

### Wallet Tidak Berubah
- **Masalah**: Saldo di tabel wallets tidak sinkron dengan transaksi
- **Fix**: Hitung saldo dari riwayat transaksi, bukan dari tabel wallets

### Number Input Spinner
- **Masalah**: Input angka punya panah atas/bawah yang mengganggu
- **Fix**: CSS global hapus spinner untuk semua `input[type='number']`

---

## 9. SQL FILES

| File | Isi |
|------|-----|
| `supabase-schema.sql` | Schema utama (profiles, jobs, proposals, dll) |
| `supabase-escrow.sql` | Tabel escrows & transactions |
| `supabase-progress.sql` | Tabel job_updates + kolom progress di jobs |
| `supabase-revision.sql` | Tabel revisions + kolom revision_status di jobs |

Semua SQL file bersifat **idempotent** (aman dijalankan ulang).

---

## 10. ALUR LENGKAP PLATFORM

```
1. REGISTER → Pilih peran (Penjoki/Pencari Jasa) → Isi data → Login
2. POSTING JOB → Client buat job baru (+ upload lampiran)
3. AJUKAN PROPOSAL → Freelancer kirim proposal (harga + estimasi)
4. TERIMA PROPOSAL → Client terima → Job ditutup untuk freelancer lain
5. PEMBAYARAN → Popup escrow → Client bayar DP/Full → Dana BEKU
6. PROGRESS → Freelancer update progress + upload file
7. REVISI → Client minta revisi → Freelancer kerjakan + upload hasil
8. APPROVE → Client puas → Rating ⭐ + Review → Dana CAIR ke wallet
9. WITHDRAW → Freelancer tarik dana dari wallet ke rekening bank
```
