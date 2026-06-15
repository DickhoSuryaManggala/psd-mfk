# 08 - Earnings & Wallet

## Tanggal: 14 Juni 2026

## Yang Dikerjakan

### 1. Earnings Page
- Stats cards: Total Pendapatan, Sudah Dibayar, Pending
- Tabel riwayat transaksi
- Status badge (Dibayar, Pending, Ditarik)
- Informasi job terkait

### 2. Wallet Page
- Card utama dengan gradient blue menampilkan saldo
- Tombol Tarik Dana dan Top Up
- Stats cards: Total Dimasukkan, Total Ditarik, Saldo Saat Ini
- Format mata uang Rupiah

## Financial Flow
```
Job Selesai → Earnings (Pending) → Earnings (Paid) → Wallet Balance → Withdrawal
```

## UI Elements
- Gradient card untuk saldo wallet
- Stats cards dengan icon berwarna
- Tabel transaksi dengan sorting
- Format angka Rupiah (toLocaleString)

## Features
- Tracking pendapatan per job
- Status pembayaran (paid/pending/withdrawn)
- Wallet balance management
- Transaction history

## Tantangan
- Kalkulasi total dari berbagai status
- Solusi: Menggunakan reduce() untuk aggregasi

## Langkah Selanjutnya
- Implementasi portfolio dan review system
