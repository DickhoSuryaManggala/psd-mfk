# 07 - Chat System

## Tanggal: 14 Juni 2026

## Yang Dikerjakan

### 1. Messages Page
- Layout 2 panel: Conversation list + Chat area
- Daftar percakapan dengan avatar dan preview pesan
- Badge unread count
- Chat area dengan bubble messages
- Input field untuk mengirim pesan
- Send on Enter key

### 2. Conversation List
- Avatar user lawan bicara
- Nama dan preview pesan terakhir
- Badge jumlah pesan belum dibaca
- Active state saat dipilih

### 3. Chat Area
- Message bubbles (blue = own, gray = other)
- Timestamp pada setiap pesan
- Scroll auto ke pesan terbaru
- Real-time send (simulated)

## UI Layout
```
┌──────────┬─────────────────────────┐
│ Conv 1   │ Chat with User X        │
│ Conv 2   │                         │
│ Conv 3   │ [Message bubbles]       │
│          │                         │
│          │ [Input] [Send]          │
└──────────┴─────────────────────────┘
```

## Features
- Select conversation dari list
- Kirim pesan text
- Pesan tersimpan di Data Context
- Real-time update (simulated)

## Tantangan
- Filtering messages per conversation
- Solusi: Filter by jobId dan participants

## Langkah Selanjutnya
- Implementasi earnings dan wallet system
