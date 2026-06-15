-- ============================================
-- JOB PROGRESS TRACKING
-- ============================================
-- Jalankan SQL ini di Supabase SQL Editor
-- ============================================

-- Add progress column to jobs table
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS progress INTEGER DEFAULT 0;
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS deliverables TEXT[] DEFAULT '{}';

-- Create job_updates table for progress logs
DROP TABLE IF EXISTS job_updates CASCADE;

CREATE TABLE job_updates (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  job_id UUID REFERENCES jobs(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL DEFAULT 'progress',
  message TEXT NOT NULL,
  progress INTEGER DEFAULT 0,
  attachments TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_job_updates_job_id ON job_updates(job_id);

ALTER TABLE job_updates ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view job updates" ON job_updates;
DROP POLICY IF EXISTS "Users can create job updates" ON job_updates;

CREATE POLICY "Users can view job updates" ON job_updates FOR SELECT USING (true);
CREATE POLICY "Users can create job updates" ON job_updates FOR INSERT WITH CHECK (true);
