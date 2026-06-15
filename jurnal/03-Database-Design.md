# 03 - Database Design

## Tanggal: 14 Juni 2026

## Yang Dikerjakan
1. Mendesain database schema menggunakan TypeScript interfaces
2. Membuat mock data untuk simulasi database

## Database Schema (Tables)

### 1. Users
| Field | Type | Description |
|-------|------|-------------|
| id | string | Primary key |
| username | string | Unique username |
| email | string | Unique email |
| password | string | Hashed password |
| fullName | string | Nama lengkap |
| role | enum | 'penjoki' \| 'pencari_jasa' \| 'admin' |
| avatar | string | URL foto profil |
| phone | string | Nomor telepon |
| address | string | Alamat |
| skills | string[] | Keahlian (untuk penjoki) |
| bio | string | Deskripsi diri |
| rating | number | Rating rata-rata |
| totalJobs | number | Total job yang diselesaikan |
| createdAt | string | Tanggal pendaftaran |
| updatedAt | string | Tanggal update terakhir |

### 2. Jobs
| Field | Type | Description |
|-------|------|-------------|
| id | string | Primary key |
| title | string | Judul job |
| description | string | Deskripsi lengkap |
| category | string | Kategori job |
| price | number | Budget/harga |
| deadline | string | Tenggat waktu |
| status | enum | 'open' \| 'applied' \| 'active' \| 'completed' \| 'cancelled' |
| clientId | string | FK → Users (pencari jasa) |
| freelancerId | string | FK → Users (penjoki) |
| attachments | string[] | File lampiran |
| requirements | string[] | Persyaratan job |
| createdAt | string | Tanggal dibuat |
| updatedAt | string | Tanggal update |

### 3. Proposals
| Field | Type | Description |
|-------|------|-------------|
| id | string | Primary key |
| jobId | string | FK → Jobs |
| freelancerId | string | FK → Users |
| proposalText | string | Isi proposal |
| price | number | Harga yang diajukan |
| estimatedDays | number | Estimasi waktu pengerjaan |
| status | enum | 'pending' \| 'accepted' \| 'rejected' |
| createdAt | string | Tanggal pengajuan |

### 4. Messages
| Field | Type | Description |
|-------|------|-------------|
| id | string | Primary key |
| senderId | string | FK → Users (pengirim) |
| receiverId | string | FK → Users (penerima) |
| jobId | string | FK → Jobs |
| content | string | Isi pesan |
| timestamp | string | Waktu pengiriman |
| isRead | boolean | Status dibaca |

### 5. Conversations
| Field | Type | Description |
|-------|------|-------------|
| id | string | Primary key |
| participants | string[] | FK → Users[] |
| jobId | string | FK → Jobs |
| lastMessage | string | Pesan terakhir |
| lastTimestamp | string | Waktu pesan terakhir |
| unreadCount | number | Jumlah pesan belum dibaca |

### 6. Earnings
| Field | Type | Description |
|-------|------|-------------|
| id | string | Primary key |
| userId | string | FK → Users |
| jobId | string | FK → Jobs |
| amount | number | Jumlah pendapatan |
| status | enum | 'paid' \| 'pending' \| 'withdrawn' |
| transactionId | string | ID transaksi |
| createdAt | string | Tanggal transaksi |

### 7. Wallets
| Field | Type | Description |
|-------|------|-------------|
| userId | string | FK → Users (PK) |
| balance | number | Saldo saat ini |
| totalEarned | number | Total pendapatan |
| totalWithdrawn | number | Total penarikan |

### 8. Portfolios
| Field | Type | Description |
|-------|------|-------------|
| id | string | Primary key |
| userId | string | FK → Users |
| title | string | Judul portfolio |
| description | string | Deskripsi |
| category | string | Kategori |
| imageUrl | string | URL gambar |
| tags | string[] | Tag/label |
| createdAt | string | Tanggal upload |

### 9. Reviews
| Field | Type | Description |
|-------|------|-------------|
| id | string | Primary key |
| jobId | string | FK → Jobs |
| reviewerId | string | FK → Users (pemberi review) |
| reviewedUserId | string | FK → Users (yang direview) |
| rating | number | Rating 1-5 |
| comment | string | Komentar |
| createdAt | string | Tanggal review |

### 10. Notifications
| Field | Type | Description |
|-------|------|-------------|
| id | string | Primary key |
| userId | string | FK → Users |
| type | enum | Tipe notifikasi |
| title | string | Judul notifikasi |
| message | string | Isi notifikasi |
| isRead | boolean | Status dibaca |
| createdAt | string | Tanggal dibuat |

## ER Relationships
- Users 1:N Jobs (sebagai client)
- Users 1:N Jobs (sebagai freelancer)
- Users 1:N Proposals
- Jobs 1:N Proposals
- Jobs 1:N Messages
- Jobs 1:1 Conversations
- Users 1:N Earnings
- Users 1:1 Wallets
- Users 1:N Portfolios
- Jobs 1:1 Reviews
- Users 1:N Notifications

## Mock Data
- 6 users (3 penjoki, 2 pencari jasa, 1 admin)
- 8 jobs (berbagai status)
- 6 proposals
- 8 messages
- 3 conversations
- 6 earnings
- 3 wallets
- 6 portfolios
- 5 reviews
- 7 notifications
