# 06 - Proposal Flow

## Tanggal: 14 Juni 2026

## Yang Dikerjakan

### 1. Proposals Page
- Tampilan berbeda berdasarkan role:
  - **Penjoki**: Melihat proposal yang sudah diajukan
  - **Pencari Jasa**: Melihat proposal yang masuk
- Status badge (Pending, Accepted, Rejected)
- Informasi harga dan estimasi waktu

### 2. Submit Proposal (Penjoki)
- Modal form untuk mengajukan proposal
- Pilih job dari daftar yang open
- Input deskripsi proposal
- Input harga dan estimasi hari
- Validasi sebelum submit

### 3. Review Proposal (Client)
- Lihat daftar proposal masuk
- Informasi freelancer (nama, rating)
- Tombol Terima/Tolak proposal
- Update status proposal real-time

## Proposal Flow
```
Penjoki mengajukan → Pending → Client review → Accepted/Rejected
                                            → Job jadi Active (jika accepted)
```

## UI Elements
- Status badges dengan warna:
  - Pending: Kuning
  - Accepted: Hijau + CheckCircle icon
  - Rejected: Merah + XCircle icon
- Modal dialog untuk submit proposal
- Card layout untuk setiap proposal

## Tantangan
- Filtering proposal berdasarkan role user
- Solusi: Conditional filtering dengan job relationship

## Langkah Selanjutnya
- Implementasi chat system
- Koneksi proposal dengan messaging
