# 02 - Auth System & Role-Based Routing

## Tanggal: 14 Juni 2026

## Yang Dikerjakan
1. Membuat `AuthContext` untuk manajemen autentikasi
   - Fungsi `login(email, password)` - Validasi credentials
   - Fungsi `logout()` - Hapus session
   - Fungsi `switchRole(role)` - Ganti role untuk demo
   - State `user` dan `isAuthenticated`

2. Membuat halaman Login (`LoginPage.tsx`)
   - Form email dan password
   - Validasi login
   - Quick login buttons untuk demo (Penjoki, Pencari Jasa, Admin)
   - UI dengan gradient background

3. Implementasi Protected Routes
   - `ProtectedRoute` component membungkus route yang butuh auth
   - Redirect ke `/login` jika belum login
   - Redirect ke `/dashboard` jika sudah login

4. Role-Based Dashboard Router
   - `DashboardRouter` memilih dashboard berdasarkan role user
   - Penjoki → `PenjokiDashboard`
   - Pencari Jasa → `ClientDashboard`
   - Admin → `AdminDashboard`

## Sistem Role
| Role | Akses |
|------|-------|
| Penjoki | Dashboard, Job, Proposal, Portfolio, Earnings, Wallet, Reviews, Messages, Notifications, Settings |
| Pencari Jasa | Dashboard, Post Job, Job Saya, Proposal Masuk, Messages, Reviews, Wallet, Notifications, Settings |
| Admin | Dashboard, Kelola User, Kelola Job, Notifications, Settings |

## Tantangan
- Mendesain sidebar menu yang berbeda untuk setiap role
- Solusi: Membuat array menu terpisah untuk setiap role di Sidebar component

## Solusi yang Diterapkan
- Context API untuk global state authentication
- Conditional rendering berdasarkan role
- Dynamic sidebar menu berdasarkan role

## Langkah Selanjutnya
- Implementasi database schema
- Membuat mock data
