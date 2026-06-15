import { createClient } from '@supabase/supabase-js';

// ============================================
// KONFIGURASI SUPABASE
// ============================================
// Ganti nilai di bawah ini dengan credentials dari Supabase project Anda
// Dapatkan dari: Supabase Dashboard > Settings > API
// ============================================

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://YOUR_PROJECT_ID.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'YOUR_ANON_KEY_HERE';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// ============================================
// CATATAN PENTING:
// 1. Buat project di https://supabase.com
// 2. Buat file .env di root project ini
// 3. Isi dengan:
//    VITE_SUPABASE_URL=https://xxxxx.supabase.co
//    VITE_SUPABASE_ANON_KEY=eyJhbGci...
// 4. Jalankan SQL schema dari file supabase-schema.sql
// ============================================
