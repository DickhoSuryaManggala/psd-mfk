# 09 - Portfolio & Review

## Tanggal: 14 Juni 2026

## Yang Dikerjakan

### 1. Portfolio Page
- Grid layout 3 kolom
- Card dengan gambar, judul, deskripsi
- Tags/label kategori
- Tombol tambah portfolio baru
- Empty state jika belum ada portfolio

### 2. Reviews Page
- Rating overview (angka besar + bintang)
- Daftar review yang diterima
- Daftar review yang diberikan
- Star rating visual (1-5)
- Reviewer info (avatar, nama, job)

## Portfolio Card
```
┌─────────────────┐
│    [Image]      │
│                 │
│ Title           │
│ Description     │
│ [Tag] [Tag]     │
│ Date            │
└─────────────────┘
```

## Review Card
```
┌──────────────────────────────┐
│ [Avatar] Name    ★★★★★      │
│          Job Title           │
│ "Comment text..."            │
│ Date                         │
└──────────────────────────────┘
```

## Features
- Upload portfolio (UI ready)
- Star rating display
- Average rating calculation
- Bidirectional review view

## Tantangan
- Kalkulasi average rating
- Solusi: Reduce + divide dengan toFixed(1)

## Langkah Selanjutnya
- Implementasi notifications dan settings
