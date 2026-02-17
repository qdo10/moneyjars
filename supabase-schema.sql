-- Money Jars Database Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  avatar_url TEXT,
  is_pro BOOLEAN DEFAULT FALSE,
  stripe_customer_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Jars table
CREATE TABLE IF NOT EXISTS jars (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  emoji TEXT DEFAULT '💰',
  color TEXT DEFAULT '#FF6B6B',
  balance DECIMAL(12, 2) DEFAULT 0,
  target_amount DECIMAL(12, 2),
  is_shared BOOLEAN DEFAULT FALSE,
  position INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Jar members (for shared jars)
CREATE TABLE IF NOT EXISTS jar_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  jar_id UUID NOT NULL REFERENCES jars(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('owner', 'editor', 'viewer')),
  invited_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  accepted_at TIMESTAMP WITH TIME ZONE,
  UNIQUE(jar_id, user_id)
);

-- Transactions
CREATE TABLE IF NOT EXISTS transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  jar_id UUID NOT NULL REFERENCES jars(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('fill', 'spend', 'transfer_in', 'transfer_out')),
  amount DECIMAL(12, 2) NOT NULL,
  note TEXT,
  date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Invites (for sharing jars)
CREATE TABLE IF NOT EXISTS invites (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  jar_id UUID NOT NULL REFERENCES jars(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  token TEXT UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(32), 'hex'),
  role TEXT NOT NULL CHECK (role IN ('editor', 'viewer')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '7 days'),
  accepted_at TIMESTAMP WITH TIME ZONE
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_jars_owner ON jars(owner_id);
CREATE INDEX IF NOT EXISTS idx_jar_members_jar ON jar_members(jar_id);
CREATE INDEX IF NOT EXISTS idx_jar_members_user ON jar_members(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_jar ON transactions(jar_id);
CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date DESC);
CREATE INDEX IF NOT EXISTS idx_invites_token ON invites(token);
CREATE INDEX IF NOT EXISTS idx_invites_email ON invites(email);

-- Row Level Security (RLS)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE jars ENABLE ROW LEVEL SECURITY;
ALTER TABLE jar_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE invites ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can view own profile" ON users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON users
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Jars policies
CREATE POLICY "Users can view own jars" ON jars
  FOR SELECT USING (
    owner_id = auth.uid() OR 
    EXISTS (
      SELECT 1 FROM jar_members 
      WHERE jar_members.jar_id = jars.id 
      AND jar_members.user_id = auth.uid()
      AND jar_members.accepted_at IS NOT NULL
    )
  );

CREATE POLICY "Users can insert own jars" ON jars
  FOR INSERT WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Users can update own jars" ON jars
  FOR UPDATE USING (
    owner_id = auth.uid() OR 
    EXISTS (
      SELECT 1 FROM jar_members 
      WHERE jar_members.jar_id = jars.id 
      AND jar_members.user_id = auth.uid()
      AND jar_members.role IN ('owner', 'editor')
      AND jar_members.accepted_at IS NOT NULL
    )
  );

CREATE POLICY "Users can delete own jars" ON jars
  FOR DELETE USING (owner_id = auth.uid());

-- Jar members policies
CREATE POLICY "Users can view jar members" ON jar_members
  FOR SELECT USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM jars WHERE jars.id = jar_members.jar_id AND jars.owner_id = auth.uid()
    )
  );

CREATE POLICY "Jar owners can manage members" ON jar_members
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM jars WHERE jars.id = jar_members.jar_id AND jars.owner_id = auth.uid()
    )
  );

-- Transactions policies
CREATE POLICY "Users can view jar transactions" ON transactions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM jars 
      WHERE jars.id = transactions.jar_id 
      AND (
        jars.owner_id = auth.uid() OR
        EXISTS (
          SELECT 1 FROM jar_members 
          WHERE jar_members.jar_id = jars.id 
          AND jar_members.user_id = auth.uid()
          AND jar_members.accepted_at IS NOT NULL
        )
      )
    )
  );

CREATE POLICY "Users can insert transactions" ON transactions
  FOR INSERT WITH CHECK (
    user_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM jars 
      WHERE jars.id = transactions.jar_id 
      AND (
        jars.owner_id = auth.uid() OR
        EXISTS (
          SELECT 1 FROM jar_members 
          WHERE jar_members.jar_id = jars.id 
          AND jar_members.user_id = auth.uid()
          AND jar_members.role IN ('owner', 'editor')
          AND jar_members.accepted_at IS NOT NULL
        )
      )
    )
  );

-- Invites policies
CREATE POLICY "Jar owners can manage invites" ON invites
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM jars WHERE jars.id = invites.jar_id AND jars.owner_id = auth.uid()
    )
  );

CREATE POLICY "Anyone can view invite by token" ON invites
  FOR SELECT USING (true);

-- Function to update user on signup (trigger)
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, name)
  VALUES (
    NEW.id, 
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1))
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
