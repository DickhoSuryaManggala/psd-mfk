# 01 - Setup Project

## Tanggal: 14 Juni 2026

## Yang Dikerjakan
1. Inisialisasi project menggunakan Vite + React + TypeScript
2. Instalasi dependencies:
   - react, react-dom (v18)
   - react-router-dom (v6) untuk routing
   - tailwindcss, postcss, autoprefixer untuk styling
   - lucide-react untuk icons
   - recharts untuk charts
3. Konfigurasi file-file project:
   - `package.json` - Dependencies dan scripts
   - `vite.config.ts` - Konfigurasi Vite
   - `tsconfig.json` - Konfigurasi TypeScript
   - `tailwind.config.js` - Konfigurasi Tailwind CSS
   - `postcss.config.js` - Konfigurasi PostCSS
   - `index.html` - Entry HTML file
4. Setup folder structure:
   - `src/components/` - Komponen UI reusable
   - `src/pages/` - Halaman-halaman aplikasi
   - `src/context/` - Context API untuk state management
   - `src/types/` - TypeScript type definitions
   - `src/data/` - Mock data (database simulation)
   - `src/layouts/` - Layout components

## Tantangan
- Vite CLI interactive prompt tidak bisa dijalankan di terminal non-interactive
- Solusi: Membuat project structure secara manual

## Solusi yang Diterapkan
- Menggunakan Vite template react-ts sebagai dasar
- Menghapus file-file template yang tidak diperlukan
- Membuat custom folder structure sesuai kebutuhan

## Langkah Selanjutnya
- Membuat types untuk database schema
- Setup context providers
- Membuat komponen UI dasar
