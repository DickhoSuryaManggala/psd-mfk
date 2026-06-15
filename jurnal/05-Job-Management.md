# 05 - Job Management

## Tanggal: 14 Juni 2026

## Yang Dikerjakan

### 1. Jobs Page
- Daftar semua jobs
- Filter berdasarkan status (Open, Applied, Active, Completed)
- Filter berdasarkan kategori
- Search bar untuk mencari job
- Card layout untuk setiap job
- Status badge berwarna
- Informasi harga, deadline, kategori

### 2. Post Job Page (Client)
- Form untuk membuat job baru
- Field: Judul, Deskripsi, Kategori, Budget, Deadline, Requirements
- Validasi form
- Auto-redirect ke halaman jobs setelah berhasil

### 3. Job Alerts Page (Penjoki)
- Daftar job yang masih open
- Informasi job yang relevan
- Tombol "Ajukan Proposal"

### 4. Job Status Flow
```
Open → Applied → Active → Completed
                 ↘ Cancelled
```

## Status Badges
- **Open**: Green - Job masih tersedia
- **Applied**: Purple - Proposal sudah diajukan
- **Active**: Yellow - Sedang dikerjakan
- **Completed**: Blue - Selesai
- **Cancelled**: Red - Dibatalkan

## Fitur Penjoki
- Browse semua job yang tersedia
- Filter job sesuai keahlian
- Ajukan proposal ke job yang diminati

## Fitur Pencari Jasa
- Posting job baru
- Lihat job yang sudah diposting
- Monitor status job

## Tantangan
- Filtering real-time dengan banyak kondisi
- Solusi: Menggunakan array.filter() dengan multiple conditions

## Langkah Selanjutnya
- Implementasi proposal system
- Koneksi job dengan proposal
