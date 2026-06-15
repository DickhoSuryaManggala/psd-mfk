-- ============================================
-- ESCROW & TRANSACTION SYSTEM
-- ============================================
-- Jalankan SQL ini di Supabase SQL Editor
-- ============================================

CREATE TYPE payment_method AS ENUM ('bank_transfer', 'ewallet', 'qris', 'manual');
CREATE TYPE escrow_status AS ENUM ('frozen', 'released', 'refunded', 'disputed');
CREATE TYPE transaction_type AS ENUM ('topup', 'payment', 'escrow_hold', 'escrow_release', 'escrow_refund', 'withdrawal');

-- 1. TABEL TRANSACTIONS
-- ============================================
DROP TABLE IF EXISTS transactions CASCADE;

CREATE TABLE transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  job_id UUID REFERENCES jobs(id) ON DELETE SET NULL,
  type transaction_type NOT NULL,
  amount INTEGER NOT NULL DEFAULT 0,
  payment_method payment_method,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  reference_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. TABEL ESCROWS
-- ============================================
DROP TABLE IF EXISTS escrows CASCADE;

CREATE TABLE escrows (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  job_id UUID REFERENCES jobs(id) ON DELETE CASCADE NOT NULL,
  client_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  freelancer_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  total_amount INTEGER NOT NULL DEFAULT 0,
  paid_amount INTEGER NOT NULL DEFAULT 0,
  payment_type TEXT NOT NULL DEFAULT 'full',
  status escrow_status NOT NULL DEFAULT 'frozen',
  payment_method payment_method,
  frozen_at TIMESTAMPTZ DEFAULT NOW(),
  released_at TIMESTAMPTZ,
  refunded_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. INDEXES
-- ============================================
CREATE INDEX idx_transactions_user_id ON transactions(user_id);
CREATE INDEX idx_transactions_job_id ON transactions(job_id);
CREATE INDEX idx_transactions_type ON transactions(type);
CREATE INDEX idx_escrows_job_id ON escrows(job_id);
CREATE INDEX idx_escrows_client_id ON escrows(client_id);
CREATE INDEX idx_escrows_freelancer_id ON escrows(freelancer_id);
CREATE INDEX idx_escrows_status ON escrows(status);

-- 4. RLS POLICIES
-- ============================================
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE escrows ENABLE ROW LEVEL SECURITY;

-- Transactions
DROP POLICY IF EXISTS "Users can view own transactions" ON transactions;
DROP POLICY IF EXISTS "System can create transactions" ON transactions;

CREATE POLICY "Users can view own transactions" ON transactions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "System can create transactions" ON transactions FOR INSERT WITH CHECK (true);
CREATE POLICY "System can update transactions" ON transactions FOR UPDATE USING (true);

-- Escrows
DROP POLICY IF EXISTS "Users can view own escrows" ON escrows;
DROP POLICY IF EXISTS "System can create escrows" ON escrows;
DROP POLICY IF EXISTS "System can update escrows" ON escrows;

CREATE POLICY "Users can view own escrows" ON escrows FOR SELECT USING (
  auth.uid() = client_id OR auth.uid() = freelancer_id
);
CREATE POLICY "System can create escrows" ON escrows FOR INSERT WITH CHECK (true);
CREATE POLICY "System can update escrows" ON escrows FOR UPDATE USING (true);

-- 5. UPDATE wallets RLS to allow system operations
-- ============================================
DROP POLICY IF EXISTS "Allow trigger to insert wallets" ON wallets;
DROP POLICY IF EXISTS "System can create wallets" ON wallets;
DROP POLICY IF EXISTS "System can update wallets" ON wallets;

CREATE POLICY "Allow trigger to insert wallets" ON wallets FOR INSERT WITH CHECK (true);
CREATE POLICY "System can update wallets" ON wallets FOR UPDATE USING (true);
