-- ============================================
-- PORTFOLIO LINKS
-- ============================================
-- Jalankan SQL ini di Supabase SQL Editor
-- ============================================

-- Add portfolio_links column to profiles
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS portfolio_links JSONB DEFAULT '[]';

-- Example structure stored in portfolio_links:
-- [
--   { "platform": "github", "url": "https://github.com/username", "label": "GitHub" },
--   { "platform": "behance", "url": "https://behance.net/username", "label": "Behance" },
--   { "platform": "dribbble", "url": "https://dribbble.com/username", "label": "Dribbble" },
--   { "platform": "linkedin", "url": "https://linkedin.com/in/username", "label": "LinkedIn" },
--   { "platform": "website", "url": "https://mywebsite.com", "label": "Website" },
--   { "platform": "instagram", "url": "https://instagram.com/username", "label": "Instagram" },
--   { "platform": "youtube", "url": "https://youtube.com/@username", "label": "YouTube" }
-- ]
