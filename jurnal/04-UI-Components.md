# 04 - UI Components & Layout

## Tanggal: 14 Juni 2026

## Yang Dikerjakan

### 1. Sidebar Component
- Fixed sidebar dengan lebar 64px (w-64)
- Background dark blue (#1E3A8A)
- Logo "MFk - Micro Freelance Kampung"
- Menu navigasi dinamis berdasarkan role
- Active state dengan border kiri biru
- Logout button di bagian bawah
- Menggunakan `NavLink` dari react-router untuk active detection

### 2. Header Component
- Sticky header dengan tinggi 64px
- Search bar dengan icon
- Notification bell dengan badge count
- Message icon
- User profile section (avatar, nama, role)
- Role switcher dropdown (untuk demo)

### 3. Dashboard Layout
- Flex layout: Sidebar (fixed) + Content area
- Content area: Header (sticky) + Main content
- Responsive padding dan spacing
- Background gray-50 untuk content area

### 4. Card Components
- Profit Area cards (pendapatan, job aktif, rating)
- Job cards (title, description, status badge, price)
- Feature list cards (numbered badges, icons)
- Detail feature cards (status indicators)

## Design System
| Element | Color | Usage |
|---------|-------|-------|
| Primary Blue | #1E3A8A | Sidebar, primary buttons |
| Blue | #3B82F6 | Active states, links |
| Green | #10B981 | Success, completed |
| Orange | #F59E0B | Warning, pending |
| Red | #EF4444 | Error, deadline |
| Gray | #6B7280 | Neutral text |

## Typography
- Font: Inter (sans-serif)
- Headings: Bold
- Body: Regular
- Small text: 12px
- Body text: 14px
- Heading: 18-24px

## Layout Patterns
- Grid 12 columns untuk dashboard
- Cards dengan rounded-xl, shadow-sm, border
- Consistent spacing (gap-4, gap-6)
- Responsive breakpoints

## Tantangan
- Membuat sidebar yang responsive dan dinamis per role
- Solusi: Menggunakan conditional rendering dengan array menu

## Langkah Selanjutnya
- Implementasi halaman-halaman utama
- Dashboard untuk setiap role
