-- ============================================
-- REVISION & APPROVAL SYSTEM
-- ============================================
-- Jalankan SQL ini di Supabase SQL Editor
-- ============================================

-- Add revision_status to jobs table
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS revision_status TEXT DEFAULT 'none';
-- Values: 'none', 'revision_requested', 'approved'
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS revision_notes TEXT DEFAULT '';

-- Create revisions table
DROP TABLE IF EXISTS revisions CASCADE;

CREATE TABLE revisions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  job_id UUID REFERENCES jobs(id) ON DELETE CASCADE NOT NULL,
  client_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  freelancer_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  attachments TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

CREATE INDEX idx_revisions_job_id ON revisions(job_id);
CREATE INDEX idx_revisions_freelancer_id ON revisions(freelancer_id);
CREATE INDEX idx_revisions_status ON revisions(status);

ALTER TABLE revisions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view revisions" ON revisions;
DROP POLICY IF EXISTS "Users can create revisions" ON revisions;
DROP POLICY IF EXISTS "Users can update revisions" ON revisions;

CREATE POLICY "Users can view revisions" ON revisions FOR SELECT USING (
  auth.uid() = client_id OR auth.uid() = freelancer_id
);
CREATE POLICY "Users can create revisions" ON revisions FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can update revisions" ON revisions FOR UPDATE USING (true);
