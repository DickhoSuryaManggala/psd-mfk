-- ============================================
-- PORTFOLIO SHOWCASE SETTINGS
-- ============================================
-- Jalankan SQL ini di Supabase SQL Editor
-- Menambahkan kolom untuk pengaturan tampilan portfolio
-- ============================================

-- Tema & pengaturan tampilan portfolio
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS portfolio_theme JSONB DEFAULT '{"preset":"indigo_night","layout":"grid"}';

-- Bio khusus untuk halaman showcase publik
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS portfolio_bio TEXT DEFAULT '';

-- Headline/tagline freelancer
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS portfolio_headline TEXT DEFAULT '';

-- Cover image untuk showcase
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS portfolio_cover_url TEXT DEFAULT '';

-- ============================================
-- CONTOH STRUKTUR portfolio_theme:
-- {
--   "preset": "indigo_night",    -- nama preset tema
--   "layout": "grid",            -- grid | masonry | list
--   "customColors": {            -- opsional, override preset
--     "primary": "#6366f1",
--     "accent": "#818cf8",
--     "background": "#0f172a",
--     "text": "#ffffff"
--   }
-- }
-- ============================================

-- PRESET TEMA YANG TERSEDIA:
-- 1. indigo_night  (dark, indigo primary)
-- 2. emerald_fresh (light, emerald primary)
-- 3. rose_elegant  (dark, rose primary)
-- 4. amber_warm    (light, amber primary)
-- 5. slate_modern  (light, slate primary)
-- 6. ocean_blue    (dark, ocean primary)
